import 'server-only'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { compare } from 'bcryptjs'
import { cookies } from 'next/headers'
import type { LoginClient } from '@/lib/login-client'

const sessionMaxAge = 8 * 60 * 60
const loginWindowMs = 15 * 60 * 1000
const maxAttempts = 5
const maxNetworkAttempts = 20
// Bounds guessing, bcrypt work and memory when failures come from many addresses.
const maxTotalAttempts = 100
const maxSessions = 32
const signingKeyPattern = /^[a-f0-9]{64}$/
const passwordHashPattern = /^\$2[aby]\$1[2-4]\$[./A-Za-z0-9]{53}$/

const state = globalThis as typeof globalThis & {
  nearbookAdminAuth?: { sessions: Map<string, number>; loginAttempts: { startedAt: number; client: LoginClient }[] }
}
state.nearbookAdminAuth ??= {
  sessions: new Map(),
  loginAttempts: [],
}
const { sessions, loginAttempts } = state.nearbookAdminAuth

export const sessionCookieName = '__Host-nearbook-admin'
export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/',
  maxAge: sessionMaxAge,
} as const

export function getAdminOrigin(): string {
  const origin = new URL(process.env.ADMIN_APP_ORIGIN ?? '')
  if (origin.href !== origin.origin + '/' || (origin.protocol !== 'https:' && origin.hostname !== 'localhost')) {
    throw new Error('ADMIN_APP_ORIGIN must be the HTTPS origin')
  }
  return origin.origin
}

function getCredentials() {
  const username = process.env.ADMIN_USERNAME?.trim() || 'admin'
  const passwordHash = process.env.ADMIN_PASSWORD_HASH ?? ''
  const signingKey = process.env.ADMIN_SESSION_SECRET ?? ''
  if (!passwordHashPattern.test(passwordHash) || !signingKeyPattern.test(signingKey)) return null
  return { username, passwordHash, signingKey }
}

export async function authenticateAdmin(username: string, password: string, client: LoginClient) {
  const credentials = getCredentials()
  if (!credentials) return { status: 'unavailable' } as const

  const now = Date.now()
  while (loginAttempts.length && loginAttempts[0].startedAt <= now - loginWindowMs) loginAttempts.shift()
  const oldest = [
    { attempts: loginAttempts.filter((attempt) => attempt.client.id === client.id), max: maxAttempts },
    { attempts: loginAttempts.filter((attempt) => client.network && attempt.client.network === client.network), max: maxNetworkAttempts },
    { attempts: loginAttempts, max: maxTotalAttempts },
  ].find(({ attempts, max }) => attempts.length >= max)?.attempts[0]
  if (oldest) {
    return {
      status: 'limited',
      retryAfter: Math.ceil((oldest.startedAt + loginWindowMs - now) / 1000),
    } as const
  }

  // Reserve a slot before bcrypt so concurrent requests share the same limit.
  const attempt = { startedAt: now, client }
  loginAttempts.push(attempt)
  if (Buffer.byteLength(password) > 72) return { status: 'invalid' } as const
  const valid = await compare(password, credentials.passwordHash)
  if (!valid || username !== credentials.username) return { status: 'invalid' } as const

  const index = loginAttempts.indexOf(attempt)
  if (index >= 0) loginAttempts.splice(index, 1)
  for (const [id, expiresAt] of sessions) {
    if (expiresAt <= now) sessions.delete(id)
  }
  if (sessions.size >= maxSessions) {
    const oldest = sessions.keys().next().value
    if (oldest) sessions.delete(oldest)
  }
  const id = randomBytes(32).toString('hex')
  const expiresAt = now + sessionMaxAge * 1000
  sessions.set(id, expiresAt)
  const payload = `${id}.${expiresAt}`
  return { status: 'ok', token: `${payload}.${sign(payload, credentials)}` } as const
}

function sign(payload: string, credentials: NonNullable<ReturnType<typeof getCredentials>>) {
  return createHmac('sha256', Buffer.from(credentials.signingKey, 'hex'))
    .update(JSON.stringify([credentials.username, credentials.passwordHash, payload]))
    .digest('hex')
}

async function readAdminSession() {
  const credentials = getCredentials()
  const token = (await cookies()).get(sessionCookieName)?.value
  if (!token || !credentials) return null

  const [id, expiresAt, signature, extra] = token.split('.')
  if (extra !== undefined || !signingKeyPattern.test(id) || !signature || !signingKeyPattern.test(signature)) return null
  const expiration = sessions.get(id)
  if (!expiration || expiration <= Date.now() || expiresAt !== String(expiration)) return null
  const expected = sign(`${id}.${expiresAt}`, credentials)
  if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) return null
  return { id, username: credentials.username }
}

export async function getAdminUsername() {
  return (await readAdminSession())?.username ?? null
}

export async function revokeAdminSession() {
  const session = await readAdminSession()
  if (session) sessions.delete(session.id)
}
