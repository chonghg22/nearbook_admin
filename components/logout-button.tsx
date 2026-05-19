'use client'

import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/auth-api/logout', { method: 'POST' })
    router.replace('/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-full border border-line px-3 py-2 text-sm font-medium text-ink transition hover:bg-stone-100"
    >
      로그아웃
    </button>
  )
}
