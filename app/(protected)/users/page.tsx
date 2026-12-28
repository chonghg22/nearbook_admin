import Link from 'next/link'
import { fetchAdminServer } from '@/lib/admin-api'
import { formatDateTime } from '@/lib/format'

type UserListResponse = {
  data: Array<{
    id: number
    email: string | null
    nickname: string | null
    region: string | null
    plan: string
    createdAt: string
  }>
}

export default async function UsersPage() {
  const response = await fetchAdminServer<UserListResponse>('/admin/users?pageSize=50')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">사용자 조회</h1>
        <p className="mt-2 text-sm text-stone-500">읽기 전용으로 사용자 요약과 가입 흐름을 확인합니다.</p>
      </div>

      <div className="overflow-x-auto rounded-[28px] bg-white shadow-panel">
        <table className="min-w-full text-sm max-lg:min-w-[max(100%,44rem)] max-lg:break-keep">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-5 py-4">이메일</th>
              <th className="px-5 py-4">닉네임</th>
              <th className="px-5 py-4">지역</th>
              <th className="px-5 py-4">플랜</th>
              <th className="px-5 py-4">가입 시각</th>
            </tr>
          </thead>
          <tbody>
            {response.data.map((user) => (
              <tr key={user.id} className="border-t border-line">
                <td className="px-5 py-4">
                  <Link href={`/users/${user.id}`} className="font-medium text-ink hover:text-forest">
                    {user.email ?? `user-${user.id}`}
                  </Link>
                </td>
                <td className="px-5 py-4 text-stone-600">{user.nickname ?? '-'}</td>
                <td className="px-5 py-4 text-stone-600">{user.region ?? '-'}</td>
                <td className="px-5 py-4 text-stone-600">{user.plan}</td>
                <td className="px-5 py-4 text-stone-600">{formatDateTime(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
