import { NextResponse } from 'next/server'
import { authenticateAdmin, getAdminOrigin, sessionCookieName, sessionCookieOptions } from '@/lib/admin-auth'
import { loginClient } from '@/lib/login-client'

const maxFormBytes = 2048
const noStore = { 'Cache-Control': 'no-store' }

async function readLoginForm(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') || !request.body) {
    return null
  }
  const reader = request.body.getReader()
  const chunks: Buffer[] = []
  let length = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > maxFormBytes) {
        await reader.cancel()
        return null
      }
      chunks.push(Buffer.from(value))
    }
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'))
}

export async function POST(request: Request) {
  const origin = getAdminOrigin()
  if (request.headers.get('origin') !== origin) {
    return new NextResponse(null, { status: 403, headers: noStore })
  }
  const form = await readLoginForm(request)
  if (!form) return new NextResponse(null, { status: 400, headers: noStore })

  const result = await authenticateAdmin(form.get('username') ?? '', form.get('password') ?? '', loginClient(request))
  if (result.status === 'unavailable') return new NextResponse(null, { status: 503, headers: noStore })
  if (result.status === 'limited') {
    return new NextResponse('로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.', {
      status: 429,
      headers: { ...noStore, 'Retry-After': String(result.retryAfter), 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  if (result.status === 'invalid') {
    return NextResponse.redirect(new URL('/login?error=credentials', origin), { status: 303, headers: noStore })
  }

  const response = NextResponse.redirect(new URL('/', origin), { status: 303, headers: noStore })
  response.cookies.set(sessionCookieName, result.token, sessionCookieOptions)
  return response
}
