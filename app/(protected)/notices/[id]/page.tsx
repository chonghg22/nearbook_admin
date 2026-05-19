import { fetchAdminServer } from '@/lib/admin-api'
import { NoticeForm } from '@/components/notice-form'

type NoticeDetailResponse = {
  data: {
    id: number
    title: string
    content: string
    category: 'general' | 'update' | 'maintenance'
    isPinned: boolean
    isPublished: boolean
  }
}

export default async function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const response = await fetchAdminServer<NoticeDetailResponse>(`/admin/notices/${id}`)
  const notice = response.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">공지 수정</h1>
        <p className="mt-2 text-sm text-stone-500">공지 내용과 게시 상태를 수정합니다.</p>
      </div>
      <NoticeForm
        endpoint={`/admin/notices/${id}`}
        method="PATCH"
        initialValue={{
          title: notice.title,
          content: notice.content,
          category: notice.category,
          isPinned: notice.isPinned,
          isPublished: notice.isPublished,
        }}
      />
    </div>
  )
}
