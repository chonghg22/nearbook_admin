import { hashSync } from 'bcryptjs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }))

const origin = 'http://localhost:3004'
const password = 'fixture-password'
const passwordHash = hashSync(password, 12)
let POST: typeof import('@/app/auth-api/login/route').POST

async function login(headers: Record<string, string>, value = 'wrong') {
  const response = await POST(new Request(`${origin}/auth-api/login`, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams({ username: 'admin', password: value }),
  }))
  return response.status
}
const from = (ip: string, value?: string) => login({ 'cf-connecting-ip': ip }, value)
async function fail(times: number, headers: Record<string, string>) {
  // A password over 72 bytes is refused before bcrypt, which keeps these tests fast.
  for (let i = 0; i < times; i++) expect(await login(headers, 'x'.repeat(73))).toBe(303)
}

describe('login limit', () => {
  beforeEach(async () => {
    vi.stubEnv('ADMIN_APP_ORIGIN', origin)
    vi.stubEnv('ADMIN_USERNAME', 'admin')
    vi.stubEnv('ADMIN_PASSWORD_HASH', passwordHash)
    vi.stubEnv('ADMIN_SESSION_SECRET', 'a'.repeat(64))
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T00:00:00Z') })
    delete (globalThis as { nearbookAdminAuth?: unknown }).nearbookAdminAuth
    vi.resetModules()
    ;({ POST } = await import('@/app/auth-api/login/route'))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('blocks only the visitor who keeps failing, not the owner', async () => {
    await fail(5, { 'cf-connecting-ip': '203.0.113.7' })
    expect(await from('203.0.113.7', password)).toBe(429)
    expect(await from('198.51.100.2', password)).toBe(303)
  })

  it('counts simultaneous attempts before checking the password', async () => {
    const statuses = await Promise.all(Array.from({ length: 7 }, () => from('203.0.113.7')))
    expect(statuses.filter((status) => status === 429)).toHaveLength(2)
  })

  it('opens again after 15 minutes', async () => {
    await fail(5, { 'cf-connecting-ip': '203.0.113.7' })
    vi.setSystemTime(Date.now() + 15 * 60 * 1000)
    expect(await from('203.0.113.7', password)).toBe(303)
  })

  it('counts addresses in one IPv6 /64 as one visitor', async () => {
    await fail(3, { 'cf-connecting-ip': '2001:db8:0:1::1' })
    await fail(2, { 'cf-connecting-ip': '2001:DB8::1:aaaa:bbbb:cccc:dddd' })
    expect(await from('2001:db8:0:1:ffff::2')).toBe(429)
    expect(await from('2001:db8:0:2::1')).toBe(303)
  })

  it('limits one IPv6 /48 that keeps changing its /64, without blocking others', async () => {
    for (let i = 1; i <= 5; i++) await fail(4, { 'cf-connecting-ip': `2001:db8:7:${i}::1` })
    expect(await from('2001:db8:7:99::1', password)).toBe(429)
    expect(await from('2001:db8:8:1::1', password)).toBe(303)
    expect(await from('198.51.100.2', password)).toBe(303)
  })

  it('shares one limit when Cloudflare gave no valid address, and ignores X-Forwarded-For', async () => {
    await fail(3, { 'x-forwarded-for': '198.51.100.1' })
    await fail(2, { 'cf-connecting-ip': 'made-up', 'x-forwarded-for': '198.51.100.2' })
    expect(await login({ 'x-forwarded-for': '198.51.100.3' }, password)).toBe(429)
  })

  it('stops everyone after 100 failures spread over many addresses', async () => {
    for (let i = 0; i < 25; i++) await fail(4, { 'cf-connecting-ip': `203.0.113.${i}` })
    expect(await from('198.51.100.2', password)).toBe(429)
  })
})
