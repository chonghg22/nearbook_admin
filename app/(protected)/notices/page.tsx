import Link from 'next/link'
import { fetchAdminServer } from '@/lib/admin-api'
import { PublishToggle } from '@/components/publish-toggle'
import { formatDateTime } from '@/lib/format'

type NoticeListResponse = {
  data: Array<{
    id: number
    title: string
    category: string
    isPinned: boolean
    isPublished: boolean
    publishedAt: string
    updatedAt: string
  }>
}

export default async function NoticesPage() {
  const response = await fetchAdminServer<NoticeListResponse>('/admin/notices?pageSize=50')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">공지 관리</h1>
          <p className="mt-2 text-sm text-stone-500">게시 상태, 고정 여부, 카테고리를 포함한 공지 운영 화면입니다.</p>
        </div>
        <Link href="/notices/new" className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white">
          공지 작성
        </Link>
      </div>

      <div className="overflow-x-auto rounded-[28px] bg-white shadow-panel">
        <table className="min-w-full text-sm max-lg:min-w-[max(100%,44rem)] max-lg:break-keep">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-5 py-4">제목</th>
              <th className="px-5 py-4">카테고리</th>
              <th className="px-5 py-4">고정</th>
              <th className="px-5 py-4">게시</th>
              <th className="px-5 py-4">수정 시각</th>
            </tr>
          </thead>
          <tbody>
            {response.data.map((notice) => (
              <tr key={notice.id} className="border-t border-line">
                <td className="px-5 py-4">
                  <Link href={`/notices/${notice.id}`} className="font-medium text-ink hover:text-forest">
                    {notice.title}
                  </Link>
                </td>
                <td className="px-5 py-4 text-stone-600">{notice.category}</td>
                <td className="px-5 py-4 text-stone-600">{notice.isPinned ? 'Y' : 'N'}</td>
                <td className="px-5 py-4"><PublishToggle id={notice.id} isPublished={notice.isPublished} /></td>
                <td className="px-5 py-4 text-stone-600">{formatDateTime(notice.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
