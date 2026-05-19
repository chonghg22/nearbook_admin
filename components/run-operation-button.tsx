'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001'

export function RunOperationButton() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  async function handleRun() {
    setLoading(true)
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.access_token) {
      setLoading(false)
      return
    }

    await fetch(`${API_BASE}/admin/operations/notifications/wishlist-digest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    })

    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleRun}
      disabled={loading}
      className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
    >
      {loading ? '실행 중...' : '위시리스트 Digest 실행'}
    </button>
  )
}
