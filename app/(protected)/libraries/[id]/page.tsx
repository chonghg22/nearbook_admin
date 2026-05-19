import { fetchAdminServer } from '@/lib/admin-api'

type LibraryDetailResponse = {
  data: {
    id: number
    name: string
    region: string
    address: string
    homepage: string | null
    phone: string | null
    type: string | null
    stats: { libraryCardCount: number }
  }
}

export default async function LibraryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const response = await fetchAdminServer<LibraryDetailResponse>(`/admin/libraries/${id}`)
  const library = response.data

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-white p-6 shadow-panel">
        <div className="text-xs uppercase tracking-[0.24em] text-stone-500">{library.region}</div>
        <h1 className="mt-2 text-3xl font-semibold text-ink">{library.name}</h1>
        <div className="mt-3 text-sm text-stone-500">{library.address}</div>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">기본 정보</h2>
          <div className="mt-4 space-y-3 text-sm text-stone-600">
            <div>홈페이지: {library.homepage ?? '-'}</div>
            <div>전화번호: {library.phone ?? '-'}</div>
            <div>타입: {library.type ?? '-'}</div>
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">운영 통계</h2>
          <div className="mt-4 text-sm text-stone-600">연결된 사용자 도서관 카드 수: {library.stats.libraryCardCount}</div>
        </div>
      </div>
    </div>
  )
}
