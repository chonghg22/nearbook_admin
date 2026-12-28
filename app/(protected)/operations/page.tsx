import { fetchAdminServer } from '@/lib/admin-api'
import { RunOperationButton } from '@/components/run-operation-button'
import { formatRate } from '@/lib/format'

type HealthResponse = {
  data: {
    totalUsers: number
    activeStatus: number
    bouncedStatus: number
    complainedStatus: number
    softFailingStatus: number
    last7DaysDeliveryRate: number
    last7DaysComplaintRate: number
  }
}

export default async function OperationsPage() {
  const response = await fetchAdminServer<HealthResponse>('/admin/operations/notifications/health')
  const health = response.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">운영 액션</h1>
        <p className="mt-2 text-sm text-stone-500">수동 실행이 필요한 운영 작업과 현재 알림 헬스를 함께 확인합니다.</p>
      </div>

      <div className="rounded-[28px] bg-white p-6 shadow-panel">
        <h2 className="text-lg font-semibold text-ink">위시리스트 알림 Digest</h2>
        <p className="mt-2 text-sm text-stone-500">즉시 실행이 필요할 때 관리자 권한으로 수동 트리거합니다.</p>
        <div className="mt-5">
          <RunOperationButton />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">활성 사용자: {health.activeStatus}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">Bounce: {health.bouncedStatus}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">Complaint: {health.complainedStatus}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">Soft failing: {health.softFailingStatus}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">7일 전달률: {formatRate(health.last7DaysDeliveryRate)}</div>
        <div className="rounded-[28px] bg-white p-6 shadow-panel">7일 complaint율: {formatRate(health.last7DaysComplaintRate)}</div>
      </div>
    </div>
  )
}
