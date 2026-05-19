'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BrandMark } from '@/components/brand-mark'

function LoginContent() {
  const params = useSearchParams()
  const supabase = createClient()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin
  const unauthorized = params.get('unauthorized')
  const userId = params.get('user_id')

  async function handleKakaoLogin() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        skipBrowserRedirect: true,
        scopes: 'profile_nickname',
        redirectTo: `${appUrl}/auth/callback`,
      },
    })

    if (error || !data.url) return

    const url = new URL(data.url)
    url.searchParams.set('scope', 'profile_nickname')
    window.location.href = url.toString()
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-[32px] bg-white p-8 shadow-panel">
        <div className="mb-8 flex items-center gap-4">
          <BrandMark />
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-stone-500">NearBook</div>
            <h1 className="text-2xl font-semibold text-ink">관리자 로그인</h1>
          </div>
        </div>
        <p className="mb-8 text-sm leading-6 text-stone-600">
          Supabase 세션으로 로그인한 뒤, 로컬에서는 인증 사용자 기준으로 접근하고 운영에서는 허용된 관리자 계정만 접근합니다.
        </p>
        {unauthorized === '1' && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="font-semibold">관리자 허용 목록에 없는 계정입니다.</div>
            {userId && <div className="mt-2 break-all">Supabase User ID: {userId}</div>}
          </div>
        )}
        <button
          onClick={handleKakaoLogin}
          className="w-full rounded-2xl bg-[#FEE500] px-5 py-4 text-base font-semibold text-[#2d2410]"
        >
          카카오로 로그인
        </button>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  )
}
