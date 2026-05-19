'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001'

const statuses = ['pending', 'in_review', 'resolved', 'archived'] as const

export function FeedbackStatusForm({ id, status }: { id: number; status: string }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleChange(nextStatus: string) {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.access_token) return

    await fetch(`${API_BASE}/admin/feedback/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    })

    router.refresh()
  }

  return (
    <select
      value={status}
      onChange={(event) => handleChange(event.target.value)}
      className="rounded-xl border border-line px-3 py-2 text-sm"
    >
      {statuses.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  )
}
