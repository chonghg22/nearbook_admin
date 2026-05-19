import { NoticeForm } from '@/components/notice-form'

export default function NewNoticePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">공지 작성</h1>
        <p className="mt-2 text-sm text-stone-500">새 공지를 작성하고 게시 여부를 바로 결정합니다.</p>
      </div>
      <NoticeForm
        endpoint="/admin/notices"
        method="POST"
        initialValue={{
          title: '',
          content: '',
          category: 'general',
          isPinned: false,
          isPublished: true,
        }}
      />
    </div>
  )
}
