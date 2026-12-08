'use client'

import { useRouter } from 'next/navigation'

export function PublishToggle({ id, isPublished }: { id: number; isPublished: boolean }) {
  const router = useRouter()

  async function handleClick() {
    await fetch(`/api/admin/notices/${id}/publish`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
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
