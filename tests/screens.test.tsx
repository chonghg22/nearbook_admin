// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminPageError from '@/app/(protected)/error'
import FeedbackDetailPage from '@/app/(protected)/feedback/[id]/page'
import FeedbackPage from '@/app/(protected)/feedback/page'
import LibrariesPage from '@/app/(protected)/libraries/page'
import NoticesPage from '@/app/(protected)/notices/page'
import OperationsPage from '@/app/(protected)/operations/page'
import DashboardPage from '@/app/(protected)/page'
import UserDetailPage from '@/app/(protected)/users/[id]/page'
import UsersPage from '@/app/(protected)/users/page'

const router = { push: vi.fn(), refresh: vi.fn() }
vi.mock('next/navigation', () => ({ useRouter: () => router }))
const fetchAdminServer = vi.fn()
vi.mock('@/lib/admin-api', () => ({ fetchAdminServer: (path: string) => fetchAdminServer(path) }))

// 한국 시각 12월 28일 0시 30분. UTC로는 아직 27일이다.
const at = '2026-12-27T15:30:00.000Z'
const shown = '2026. 12. 28. 오전 12:30:00'
const params = Promise.resolve({ id: '1' })

const health = (delivery?: number | null, complaint?: number | null) => ({
  totalUsers: 20,
  activeStatus: 19,
  bouncedStatus: 1,
  complainedStatus: 0,
  softFailingStatus: 0,
  last7DaysDeliveryRate: delivery,
  last7DaysComplaintRate: complaint,
})

async function show(page: () => Promise<React.ReactElement>, data: unknown) {
  fetchAdminServer.mockResolvedValue({ data })
  return render(await page()).container
}

const operations = async (delivery?: number | null, complaint?: number | null) =>
  (await show(() => OperationsPage(), health(delivery, complaint))).textContent

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

describe('전달률과 complaint율', () => {
  it('shows a 0–1 ratio as a percentage', async () => {
    const text = await operations(0.95, 0.001)
    expect(text).toContain('7일 전달률: 95.0%')
    expect(text).toContain('7일 complaint율: 0.1%')
  })

  it.each([
    [1, '100.0%'],
    [0, '0.0%'],
    [0.0003, '0.03%'],
    [0.00001, '0.01% 미만'],
    [undefined, '-'],
    [null, '-'],
  ])('shows %s as %s', async (ratio, expected) => {
    expect(await operations(1, ratio)).toContain(`complaint율: ${expected}`)
  })

  it('does the same on the dashboard', async () => {
    const page = await show(() => DashboardPage(), {
      totals: { users: 20, notices: 0, feedback: 0 },
      feedbackByStatus: [],
      recentFeedback: [],
      notifications: health(19 / 20, 0),
      apiUsage: [],
    })
    expect(page.textContent).toContain('7일 전달률: 95.0%')
  })
})

describe(`시각은 한국 시각 (TZ=${process.env.TZ ?? '지정 없음'})`, () => {
  const screens: Array<[string, () => Promise<React.ReactElement>, unknown]> = [
    [
      '대시보드',
      () => DashboardPage(),
      {
        totals: { users: 0, notices: 0, feedback: 1 },
        feedbackByStatus: [],
        recentFeedback: [{ id: 1, title: '의견', status: 'pending', category: 'bug', createdAt: at }],
        notifications: health(0, 0),
        apiUsage: [],
      },
    ],
    ['이용자 목록', () => UsersPage(), [{ id: 1, email: null, nickname: null, region: null, plan: 'free', createdAt: at }]],
    [
      '이용자 상세',
      () => UserDetailPage({ params }),
      { id: 1, plan: 'free', createdAt: at, stats: { wishlistCount: 0, libraryCardCount: 0, feedbackCount: 0 } },
    ],
    ['도서관 목록', () => LibrariesPage(), [{ id: 1, name: '도서관', region: '', address: '', updatedAt: at }]],
    ['의견 목록', () => FeedbackPage(), [{ id: 1, title: '의견', category: 'bug', status: 'pending', createdAt: at }]],
    ['의견 상세', () => FeedbackDetailPage({ params }), { id: 1, title: '의견', status: 'pending', createdAt: at }],
    ['공지 목록', () => NoticesPage(), [{ id: 1, title: '공지', category: 'general', updatedAt: at }]],
  ]

  it.each(screens)('%s', async (_name, page, data) => {
    expect((await show(page, data)).textContent).toContain(shown)
  })
})

// jsdom은 배치를 계산하지 않아, 표를 감싼 영역이 옆으로 밀리는 설정인지만 본다.
describe('좁은 화면의 표', () => {
  it.each([
    ['이용자', () => UsersPage()],
    ['도서관', () => LibrariesPage()],
    ['의견', () => FeedbackPage()],
    ['공지', () => NoticesPage()],
  ])('%s 표는 표 영역 안에서 옆으로 밀 수 있다', async (_name, page) => {
    const wrapper = (await show(page, [])).querySelector('table')!.parentElement!
    expect(wrapper.classList).toContain('overflow-x-auto')
    expect(wrapper.classList).not.toContain('overflow-hidden')
  })
})

describe('다시 시도', () => {
  it('asks the server for the data again, then clears the error', () => {
    const reset = vi.fn()
    render(<AdminPageError reset={reset} />)
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(router.refresh).toHaveBeenCalledOnce()
    expect(reset).toHaveBeenCalledOnce()
  })
})
