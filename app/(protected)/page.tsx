import Link from 'next/link'
import { fetchAdminServer } from '@/lib/admin-api'
import { formatDateTime, formatRate } from '@/lib/format'

type DashboardResponse = {
  data: {
    totals: { users: number; notices: number; feedback: number }
    feedbackByStatus: Array<{ status: string; count: number }>
    recentFeedback: Array<{ id: number; title: string; status: string; category: string; createdAt: string }>
    notifications: {
      totalUsers: number
      activeStatus: number
      bouncedStatus: number
      complainedStatus: number
      softFailingStatus: number
      last7DaysDeliveryRate: number
      last7DaysComplaintRate: number
    }
    apiUsage: Array<{ provider: string; total: number; cachedHits: number; avgDurationMs: number }>
  }
}

function StatCard({ label, value, description }: { label: string; value: string; description: string }) {
  return (
    <div className="rounded-[28px] bg-white p-6 shadow-panel">
      <div className="text-sm text-stone-500">{label}</div>
      <div className="mt-3 text-3xl font-semibold text-ink">{value}</div>
      <div className="mt-2 text-sm text-stone-500">{description}</div>
    </div>
  )
}

export default async function DashboardPage() {
  const response = await fetchAdminServer<DashboardResponse>('/admin/dashboard')
  const { totals, feedbackByStatus, recentFeedback, notifications, apiUsage } = response.data

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] bg-forest px-7 py-8 text-white shadow-panel">
        <div className="text-xs uppercase tracking-[0.26em] text-moss">Operations</div>
        <h1 className="mt-3 text-3xl font-semibold">NearBook 운영 개요</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/80">
          공지, 피드백, 알림 상태, API 사용량을 한 화면에서 보고 즉시 운영 액션으로 이어지는 관리자 콘솔입니다.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="사용자 수" value={String(totals.users)} description="현재 가입 사용자 기준" />
        <StatCard label="공지 수" value={String(totals.notices)} description="게시/비게시 전체" />
        <StatCard label="피드백 수" value={String(totals.feedback)} description="누적 접수 건" />
        <StatCard
          label="알림 활성 사용자"
          value={String(notifications.activeStatus)}
          description={`총 ${notifications.totalUsers}명 중 활성`}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">최근 피드백</h2>
            <Link href="/feedback" className="text-sm font-medium text-forest">
              전체 보기
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentFeedback.map((item) => (
              <Link key={item.id} href={`/feedback/${item.id}`} className="block rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-ink">{item.title}</div>
                    <div className="mt-1 text-xs text-stone-500">
                      {item.category} · {formatDateTime(item.createdAt)}
                    </div>
                  </div>
                  <span className="rounded-full bg-moss/60 px-3 py-1 text-xs font-semibold text-forest">
                    {item.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">피드백 상태 분포</h2>
          <div className="mt-4 space-y-3">
            {feedbackByStatus.map((item) => (
              <div key={item.status} className="flex items-center justify-between rounded-2xl border border-line px-4 py-3">
                <span className="text-sm text-ink">{item.status}</span>
                <span className="text-sm font-semibold text-forest">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">알림 상태</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line p-4 text-sm">Bounced: {notifications.bouncedStatus}</div>
            <div className="rounded-2xl border border-line p-4 text-sm">Complained: {notifications.complainedStatus}</div>
            <div className="rounded-2xl border border-line p-4 text-sm">Soft failing: {notifications.softFailingStatus}</div>
            <div className="rounded-2xl border border-line p-4 text-sm">
              7일 전달률: {formatRate(notifications.last7DaysDeliveryRate)}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-white p-6 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">최근 7일 API 사용량</h2>
          <div className="mt-4 space-y-3">
            {apiUsage.map((item) => (
              <div key={item.provider} className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-ink">{item.provider}</div>
                  <div className="text-sm text-stone-500">{item.total} calls</div>
                </div>
                <div className="mt-2 text-sm text-stone-500">
                  cache hit {item.cachedHits} · avg {item.avgDurationMs.toFixed(1)}ms
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
