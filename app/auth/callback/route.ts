import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? origin

  if (code) {
    const response = NextResponse.redirect(`${appUrl}${next}`)
    const supabase = await createRouteHandlerClient(response)
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return response
  }

  return NextResponse.redirect(`${appUrl}/login?error=auth`)
}
