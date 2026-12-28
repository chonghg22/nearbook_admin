'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { confirmUnpublish, saveToAdminApi } from '@/lib/save'

export function PublishToggle({ id, isPublished }: { id: number; isPublished: boolean }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    if (isPublished && !confirmUnpublish()) return
    setSaving(true)
    setError(null)
    const failure = await saveToAdminApi(`/admin/notices/${id}/publish`, 'PATCH', { isPublished: !isPublished })
    setSaving(false)
    if (failure) setError(failure)
    else router.refresh()
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={saving}
        className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
          isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
        }`}
      >
        {isPublished ? '게시 중' : '비게시'}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 max-lg:min-w-40 max-lg:max-w-56 max-lg:break-keep">{error}</p>}
    </div>
  )
}
