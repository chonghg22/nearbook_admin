/** 관리자 API에 저장하고, 실패하면 화면에 보여줄 문구를 돌려준다. 성공이면 null. */
export async function saveToAdminApi(path: string, method: 'POST' | 'PATCH', body: unknown): Promise<string | null> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (response.ok) return null
    if (response.status === 401) return '로그인이 끝났습니다. 다시 로그인해 주세요.'
  } catch {
    // The network failed; the message below covers it.
  }
  return '저장하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

export const confirmUnpublish = () =>
  window.confirm('이 공지를 숨길까요? 이용자 화면에서 바로 사라집니다.')
