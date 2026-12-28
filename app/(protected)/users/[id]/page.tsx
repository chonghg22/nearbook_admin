import { fetchAdminServer } from '@/lib/admin-api'
import { formatDateTime } from '@/lib/format'

type UserDetailResponse = {
  data: {
    id: number
    email: string | null
    nickname: string | null
    region: string | null
    plan: string
    createdAt: string
    stats: {
      wishlistCount: number
      libraryCardCount: number
      feedbackCount: number
    }
  }
}

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const response = await fetchAdminServer<UserDetailResponse>(`/admin/users/${id}`)
  const user = response.data

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-white p-6 shadow-panel">
        <div className="text-xs uppercase tracking-[0.24em] text-stone-500">{user.plan}</div>
        <h1 className="mt-2 text-3xl font-semibold text-ink">{user.email ?? `user-${user.id}`}</h1>
        <div className="mt-3 text-sm text-stone-500">가입 시각: {formatDateTime(user.createdAt)}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">위시리스트: {user.stats.wishlistCount}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">도서관 카드: {user.stats.libraryCardCount}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">피드백: {user.stats.feedbackCount}</div>
      </div>
    </div>
  )
}
