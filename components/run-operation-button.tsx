'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function RunOperationButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleRun() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/operations/notifications/wishlist-digest', { method: 'POST' })
      if (response.status === 503) {
        setError('위시리스트 알림 수동 실행을 사용할 수 없습니다.')
      } else if (!response.ok) {
        setError('위시리스트 알림 실행에 실패했습니다.')
      } else {
        router.refresh()
      }
    } catch {
      setError('위시리스트 알림 실행에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleRun}
        disabled={loading}
        className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {loading ? '실행 중...' : '위시리스트 Digest 실행'}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}
