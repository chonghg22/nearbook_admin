'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { checkNotice, confirmUnpublish, saveToAdminApi } from '@/lib/save'

type NoticeValue = {
  title: string
  content: string
  category: 'general' | 'update' | 'maintenance'
  isPinned: boolean
  isPublished: boolean
}

export function NoticeForm({
  endpoint,
  method,
  initialValue,
}: {
  endpoint: string
  method: 'POST' | 'PATCH'
  initialValue: NoticeValue
}) {
  const router = useRouter()
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const problem = checkNotice(value)
    if (problem) {
      setError(problem)
      return
    }
    if (initialValue.isPublished && !value.isPublished && !confirmUnpublish()) return
    setLoading(true)
    setError(null)

    const failure = await saveToAdminApi(endpoint, method, value)
    if (failure) {
      setError(failure)
      setLoading(false)
      return
    }

    router.push('/notices')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] bg-white p-6 shadow-panel">
      <div className="space-y-2">
        <label className="text-sm font-medium text-ink">제목</label>
        <input
          value={value.title}
          onChange={(event) => setValue((prev) => ({ ...prev, title: event.target.value }))}
          className="w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-forest"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-ink">내용</label>
        <textarea
          value={value.content}
          onChange={(event) => setValue((prev) => ({ ...prev, content: event.target.value }))}
          className="min-h-64 w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-forest"
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2 text-sm font-medium text-ink">
          <span>카테고리</span>
          <select
            value={value.category}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, category: event.target.value as NoticeValue['category'] }))
            }
            className="w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-forest"
          >
            <option value="general">general</option>
            <option value="update">update</option>
            <option value="maintenance">maintenance</option>
          </select>
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={value.isPinned}
            onChange={(event) => setValue((prev) => ({ ...prev, isPinned: event.target.checked }))}
          />
          상단 고정
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={value.isPublished}
            onChange={(event) => setValue((prev) => ({ ...prev, isPublished: event.target.checked }))}
          />
          게시 상태
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {loading ? '저장 중...' : '저장'}
      </button>
    </form>
  )
}
