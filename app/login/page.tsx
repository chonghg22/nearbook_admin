import { redirect } from 'next/navigation'
import { BrandMark } from '@/components/brand-mark'
import { getAdminUsername } from '@/lib/admin-auth'

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>
}) {
  if (await getAdminUsername()) redirect('/')
  const { error } = await searchParams

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-[32px] bg-white p-8 shadow-panel">
        <div className="mb-8 flex items-center gap-4">
          <BrandMark />
          <h1 className="text-2xl font-semibold text-ink">NearBook 관리자 로그인</h1>
        </div>
        <form action="/auth-api/login" method="post" className="space-y-4">
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>아이디</span>
            <input name="username" autoComplete="username" maxLength={128} required
              className="w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-forest" />
          </label>
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>비밀번호</span>
            <input name="password" type="password" autoComplete="current-password" maxLength={72} required
              className="w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-forest" />
          </label>
          {error === 'credentials' && (
            <p role="alert" className="text-sm text-red-700">아이디 또는 비밀번호를 확인해 주세요.</p>
          )}
          <button type="submit" className="w-full rounded-2xl bg-forest px-5 py-4 font-semibold text-white">
            로그인
          </button>
        </form>
      </div>
    </div>
  )
}
