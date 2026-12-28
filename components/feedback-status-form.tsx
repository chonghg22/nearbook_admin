'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveToAdminApi } from '@/lib/save'

const statuses = ['pending', 'in_review', 'resolved', 'archived'] as const

export function FeedbackStatusForm({ id, status }: { id: number; status: string }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleChange(nextStatus: string) {
    setSaving(true)
    setError(null)
    const failure = await saveToAdminApi(`/admin/feedback/${id}/status`, 'PATCH', { status: nextStatus })
    setSaving(false)
    if (failure) setError(failure)
    else router.refresh()
  }

  return (
    <div>
      <select
        value={status}
        disabled={saving}
        onChange={(event) => handleChange(event.target.value)}
        className="rounded-xl border border-line px-3 py-2 text-sm disabled:opacity-60"
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 max-lg:min-w-40 max-lg:max-w-56 max-lg:break-keep">{error}</p>}
    </div>
  )
}
