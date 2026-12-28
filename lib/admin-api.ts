import 'server-only'
import { redirect } from 'next/navigation'
import { getAdminUsername } from '@/lib/admin-auth'

const allowedPaths = {
  GET: /^\/admin\/(?:dashboard|(?:users|libraries|feedback|notices)(?:\/[1-9]\d*)?|operations\/notifications\/health)$/,
  POST: /^\/admin\/(?:notices|operations\/notifications\/wishlist-digest)$/,
  PATCH: /^\/admin\/(?:notices\/[1-9]\d*(?:\/publish)?|feedback\/[1-9]\d*\/status)$/,
}

type AdminMethod = keyof typeof allowedPaths

export async function requestAdminApi(path: string, method: AdminMethod, body?: string) {
  const token = process.env.ADMIN_API_TOKEN
  const origin = new URL(process.env.INTERNAL_API_URL ?? 'http://localhost:3001')
  const url = new URL(path, origin)
  if (url.origin !== origin.origin || !allowedPaths[method].test(url.pathname)) {
    return new Response(null, { status: 404 })
  }
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return Response.json({ error: 'admin_api_token' }, { status: 503 })

  return fetch(url, {
    method,
    body,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(path.endsWith('/wishlist-digest') ? 120_000 : 15_000),
  })
}

export async function fetchAdminServer<T>(path: string): Promise<T> {
  if (!(await getAdminUsername())) redirect('/login')

  const response = await requestAdminApi(path, 'GET')
  if (!response.ok) throw new Error(`Admin API request failed (${response.status})`)
  return response.json() as Promise<T>
}
