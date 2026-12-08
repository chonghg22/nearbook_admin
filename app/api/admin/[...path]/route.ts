import { getAdminOrigin, getAdminUsername } from '@/lib/admin-auth'
import { requestAdminApi } from '@/lib/admin-api'

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }

async function handle(request: Request, method: 'GET' | 'POST' | 'PATCH') {
  if (!(await getAdminUsername())) return new Response(null, { status: 401, headers })
  if (method !== 'GET' && request.headers.get('origin') !== getAdminOrigin()) {
    return new Response(null, { status: 403, headers })
  }

  const url = new URL(request.url)
  const path = url.pathname.slice('/api'.length) + url.search
  const body = method !== 'GET' && request.body ? await request.text() : undefined
  try {
    const response = await requestAdminApi(path, method, body)
    const contentType = response.headers.get('content-type')
    return new Response(contentType?.includes('application/json') ? response.body : null, {
      status: response.status,
      headers: { ...headers, ...(contentType?.includes('application/json') && { 'Content-Type': 'application/json' }) },
    })
  } catch {
    return new Response(null, { status: 502, headers })
  }
}

export const GET = (request: Request) => handle(request, 'GET')
export const POST = (request: Request) => handle(request, 'POST')
export const PATCH = (request: Request) => handle(request, 'PATCH')
