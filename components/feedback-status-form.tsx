'use client'

import { useRouter } from 'next/navigation'

const statuses = ['pending', 'in_review', 'resolved', 'archived'] as const

export function FeedbackStatusForm({ id, status }: { id: number; status: string }) {
  const router = useRouter()

  async function handleChange(nextStatus: string) {
    await fetch(`/api/admin/feedback/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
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
