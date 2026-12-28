import Link from 'next/link'
import { fetchAdminServer } from '@/lib/admin-api'
import { formatDateTime } from '@/lib/format'

type LibraryListResponse = {
  data: Array<{
    id: number
    name: string
    region: string
    address: string
    homepage: string | null
    updatedAt: string
  }>
}

export default async function LibrariesPage() {
  const response = await fetchAdminServer<LibraryListResponse>('/admin/libraries?pageSize=50')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">도서관 조회</h1>
        <p className="mt-2 text-sm text-stone-500">읽기 전용으로 도서관 데이터와 사용자 카드 연결 규모를 확인합니다.</p>
      </div>

      <div className="overflow-x-auto rounded-[28px] bg-white shadow-panel">
        <table className="min-w-full text-sm max-lg:min-w-[max(100%,44rem)] max-lg:break-keep">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-5 py-4">도서관명</th>
              <th className="px-5 py-4">지역</th>
              <th className="px-5 py-4">주소</th>
              <th className="px-5 py-4">수정 시각</th>
            </tr>
          </thead>
          <tbody>
            {response.data.map((library) => (
              <tr key={library.id} className="border-t border-line">
                <td className="px-5 py-4">
                  <Link href={`/libraries/${library.id}`} className="font-medium text-ink hover:text-forest">
                    {library.name}
                  </Link>
                </td>
                <td className="px-5 py-4 text-stone-600">{library.region}</td>
                <td className="px-5 py-4 text-stone-600">{library.address}</td>
                <td className="px-5 py-4 text-stone-600">{formatDateTime(library.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
