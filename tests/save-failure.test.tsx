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

  it('does not ask to log in again when the server token is wrong', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'admin_api_token' }, { status: 502 }))
    act()
    const text = (await screen.findByRole('alert')).textContent
    expect(text).toContain('ADMIN_API_TOKEN')
    expect(text).not.toContain('잠시 후')
  })

  it('refreshes without a warning when saved', async () => {
    fetchMock.mockResolvedValue(Response.json({ data: {} }))
    act()
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('notice input', () => {
  const save = (title: string, content: string) => {
    render(<NoticeForm endpoint="/admin/notices" method="POST" initialValue={{ ...notice, title, content, isPublished: true }} />)
    fireEvent.click(screen.getByRole('button', { name: '저장' }))
  }

  it.each([
    ['가', '점검 내용입니다', '제목은 2자 이상'],
    [' 가 ', '점검 내용입니다', '제목은 2자 이상'],
    ['점검', '네글자다', '내용은 5자 이상'],
    ['가'.repeat(257), '점검 내용입니다', '제목은 2자 이상 256자 이하'],
    ['점검', '가'.repeat(20001), '내용은 5자 이상 20,000자 이하'],
  ])('is checked before it is sent (%#)', async (title, content, message) => {
    save(title, content)
    expect((await screen.findByRole('alert')).textContent).toContain(message)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('accepts the shortest title and content', async () => {
    fetchMock.mockResolvedValue(Response.json({ data: {} }))
    save('점검', '다섯글자다')
    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/notices'))
  })

  it.each([
    [['title must be longer than or equal to 2 characters'], '제목은 2자 이상'],
    [['content must be shorter than or equal to 20000 characters'], '내용은 5자 이상'],
    [['category must be one of the following values: general'], '입력한 값'],
  ])('says what to fix when the server refuses it (%#)', async (message, expected) => {
    fetchMock.mockResolvedValue(Response.json({ statusCode: 400, message, error: 'Bad Request' }, { status: 400 }))
    save('점검', '점검 내용입니다')
    const text = (await screen.findByRole('alert')).textContent
    expect(text).toContain(expected)
    expect(text).not.toContain('잠시 후')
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
