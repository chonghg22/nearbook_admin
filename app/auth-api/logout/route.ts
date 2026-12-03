import { NextResponse } from 'next/server'
import { getAdminOrigin, revokeAdminSession, sessionCookieName, sessionCookieOptions } from '@/lib/admin-auth'

export async function POST(request: Request) {
  const origin = getAdminOrigin()
  const headers = { 'Cache-Control': 'no-store' }
  if (request.headers.get('origin') !== origin) return new NextResponse(null, { status: 403, headers })
  await revokeAdminSession()
  const response = NextResponse.redirect(new URL('/login', origin), { status: 303, headers })
  response.cookies.set(sessionCookieName, '', { ...sessionCookieOptions, maxAge: 0 })
  return response
}
