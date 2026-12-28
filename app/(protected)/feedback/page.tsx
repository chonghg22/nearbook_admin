import Link from 'next/link'
import { fetchAdminServer } from '@/lib/admin-api'
import { FeedbackStatusForm } from '@/components/feedback-status-form'
import { formatDateTime } from '@/lib/format'

type FeedbackListResponse = {
  data: Array<{
    id: number
    category: string
    title: string
    status: string
    contactEmail: string | null
    createdAt: string
  }>
}

export default async function FeedbackPage() {
  const response = await fetchAdminServer<FeedbackListResponse>('/admin/feedback?pageSize=50')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">피드백 관리</h1>
        <p className="mt-2 text-sm text-stone-500">사용자 피드백을 검토하고 상태를 운영 단계에 맞게 갱신합니다.</p>
      </div>

      <div className="overflow-x-auto rounded-[28px] bg-white shadow-panel">
        <table className="min-w-full text-sm max-lg:min-w-[max(100%,44rem)] max-lg:break-keep">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-5 py-4">제목</th>
              <th className="px-5 py-4">카테고리</th>
              <th className="px-5 py-4">연락처</th>
              <th className="px-5 py-4">상태</th>
              <th className="px-5 py-4">생성 시각</th>
            </tr>
          </thead>
          <tbody>
            {response.data.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="px-5 py-4">
                  <Link href={`/feedback/${item.id}`} className="font-medium text-ink hover:text-forest">
                    {item.title}
                  </Link>
                </td>
                <td className="px-5 py-4 text-stone-600">{item.category}</td>
                <td className="px-5 py-4 text-stone-600">{item.contactEmail ?? '-'}</td>
                <td className="px-5 py-4"><FeedbackStatusForm id={item.id} status={item.status} /></td>
                <td className="px-5 py-4 text-stone-600">{formatDateTime(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
