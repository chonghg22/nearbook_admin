'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001'

export function PublishToggle({ id, isPublished }: { id: number; isPublished: boolean }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleClick() {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.access_token) return

    await fetch(`${API_BASE}/admin/notices/${id}/publish`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ isPublished: !isPublished }),
    })

    router.refresh()
  }

  return (
    <button
      onClick={handleClick}
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
      }`}
    >
      {isPublished ? '게시 중' : '비게시'}
    </button>
  )
}
