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
    const reply = await response.json().catch(() => null)
    if (reply?.error === 'admin_api_token') {
      return '저장하지 못했습니다. 관리자 서버의 ADMIN_API_TOKEN 설정이 API와 맞지 않습니다. 다시 로그인해도 해결되지 않습니다.'
    }
    if (response.status === 400) return describeInputError(reply?.message)
  } catch {
    // The network failed; the message below covers it.
  }
  return '저장하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

const titleRule = '제목은 2자 이상 256자 이하로 써 주세요.'
const contentRule = '내용은 5자 이상 20,000자 이하로 써 주세요.'

/** nearbook API의 공지 입력 규칙과 같다. 띄어쓰기만으로 채운 글도 막는다. */
export function checkNotice({ title, content }: { title: string; content: string }): string | null {
  const fits = (text: string, min: number, max: number) => [...text.trim()].length >= min && [...text].length <= max
  if (!fits(title, 2, 256)) return titleRule
  if (!fits(content, 5, 20000)) return contentRule
  return null
}

/** API는 "title must be ..."처럼 칸 이름으로 시작하는 영어 문장 목록을 돌려준다. */
function describeInputError(message: unknown): string {
  const reasons = [message].flat().map(String)
  const rules = [
    reasons.some((reason) => reason.startsWith('title ')) && titleRule,
    reasons.some((reason) => reason.startsWith('content ')) && contentRule,
  ].filter(Boolean)
  return rules.length ? rules.join(' ') : '저장하지 못했습니다. 입력한 값을 확인해 주세요.'
}

export const confirmUnpublish = () =>
  window.confirm('이 공지를 숨길까요? 이용자 화면에서 바로 사라집니다.')
