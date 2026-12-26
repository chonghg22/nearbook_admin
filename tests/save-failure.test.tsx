// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FeedbackStatusForm } from '@/components/feedback-status-form'
import { NoticeForm } from '@/components/notice-form'
import { PublishToggle } from '@/components/publish-toggle'

const router = { push: vi.fn(), refresh: vi.fn() }
vi.mock('next/navigation', () => ({ useRouter: () => router }))

const fetchMock = vi.fn()
const confirmMock = vi.fn()
const notice = { title: '점검 안내', content: '점검 내용입니다', category: 'general' as const, isPinned: false }

const actions = {
  '게시 상태': () => {
    render(<PublishToggle id={1} isPublished={false} />)
    fireEvent.click(screen.getByRole('button', { name: '비게시' }))
  },
  '의견 상태': () => {
    render(<FeedbackStatusForm id={1} status="pending" />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'resolved' } })
  },
  '공지 저장': () => {
    render(<NoticeForm endpoint="/admin/notices/1" method="PATCH" initialValue={{ ...notice, isPublished: true }} />)
    fireEvent.click(screen.getByRole('button', { name: '저장' }))
  },
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('confirm', confirmMock)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe.each(Object.entries(actions))('%s', (_name, act) => {
  it('says so when saving fails, and lets the owner try again', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 502 }))
    act()
    expect((await screen.findByRole('alert')).textContent).toContain('저장하지 못했습니다')
    expect(router.refresh).not.toHaveBeenCalled()
    expect(screen.queryByText('저장 중...')).toBeNull()
  })

  it('says so when the network is down', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    act()
    expect((await screen.findByRole('alert')).textContent).toContain('저장하지 못했습니다')
    expect(screen.queryByText('저장 중...')).toBeNull()
  })

  it('asks to log in again when the session has ended', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }))
    act()
    expect((await screen.findByRole('alert')).textContent).toContain('다시 로그인')
  })

  it('refreshes without a warning when saved', async () => {
    fetchMock.mockResolvedValue(Response.json({ data: {} }))
    act()
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('taking a notice down', () => {
  const unpublish = {
    '목록 버튼': () => {
      render(<PublishToggle id={1} isPublished />)
      fireEvent.click(screen.getByRole('button', { name: '게시 중' }))
    },
    '수정 화면': () => {
      render(<NoticeForm endpoint="/admin/notices/1" method="PATCH" initialValue={{ ...notice, isPublished: true }} />)
      fireEvent.click(screen.getByRole('checkbox', { name: '게시 상태' }))
      fireEvent.click(screen.getByRole('button', { name: '저장' }))
    },
  }

  it.each(Object.entries(unpublish))('is confirmed first (%s)', async (_name, act) => {
    confirmMock.mockReturnValue(false)
    act()
    expect(confirmMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).not.toHaveBeenCalled()

    cleanup()
    confirmMock.mockReturnValue(true)
    fetchMock.mockResolvedValue(Response.json({ data: {} }))
    act()
    await waitFor(() => expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ isPublished: false }))
  })
})
