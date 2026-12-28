import { FeedbackStatusForm } from '@/components/feedback-status-form'
import { fetchAdminServer } from '@/lib/admin-api'
import { formatDateTime } from '@/lib/format'

type FeedbackDetailResponse = {
  data: {
    id: number
    category: string
    title: string
    body: string
    status: string
    contactEmail: string | null
    pageUrl: string | null
    userAgent: string | null
    createdAt: string
    user: { id: number; email: string | null; nickname: string | null; plan: string } | null
  }
}

export default async function FeedbackDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const response = await fetchAdminServer<FeedbackDetailResponse>(`/admin/feedback/${id}`)
  const item = response.data

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-white p-6 shadow-panel">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-stone-500">{item.category}</div>
            <h1 className="mt-2 text-3xl font-semibold text-ink">{item.title}</h1>
            <div className="mt-3 text-sm text-stone-500">{formatDateTime(item.createdAt)}</div>
          </div>
          <FeedbackStatusForm id={item.id} status={item.status} />
        </div>
        <div className="mt-6 whitespace-pre-wrap rounded-2xl bg-stone-50 p-5 text-sm leading-7 text-ink">{item.body}</div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">작성자 정보</h2>
          <div className="mt-4 space-y-3 text-sm text-stone-600">
            <div>연락 이메일: {item.contactEmail ?? '-'}</div>
            <div>회원 연결: {item.user?.email ?? '비회원 또는 매핑 없음'}</div>
            <div>닉네임: {item.user?.nickname ?? '-'}</div>
            <div>플랜: {item.user?.plan ?? '-'}</div>
          </div>
        </div>

        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">환경 정보</h2>
          <div className="mt-4 space-y-3 break-all text-sm text-stone-600">
            <div>페이지 URL: {item.pageUrl ?? '-'}</div>
            <div>User-Agent: {item.userAgent ?? '-'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
