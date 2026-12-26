import 'server-only'
import { isIP } from 'node:net'

export type LoginClient = { id: string; network?: string }

/**
 * 로그인 실패를 세는 접속자 구분값.
 *
 * CF-Connecting-IP는 Cloudflare가 방문자가 보낸 값을 덮어써서 넣는다. 모든 외부 요청이 Cloudflare
 * Tunnel로만 들어올 때만 믿을 수 있다(compose.yaml이 포트를 127.0.0.1에만 여는 이유). 포트를 밖에 열거나
 * 다른 프록시를 앞에 두면 이 값을 꾸밀 수 있으므로 여기도 함께 바꿔야 한다.
 * X-Forwarded-For는 방문자가 보낸 값이 섞이므로 쓰지 않는다. 값이 없거나 주소가 아니면 모두 한 접속자로 센다.
 */
export function loginClient(request: Request): LoginClient {
  const ip = request.headers.get('cf-connecting-ip')?.trim() ?? ''
  const version = isIP(ip)
  if (version === 4) return { id: ip }
  if (version === 6 && !ip.includes('%')) return ipv6Client(ip)
  return { id: 'unknown' }
}

// 한 회선이 IPv6 /64 전체를 받으므로 앞의 네 묶음을 한 접속자로 본다. 통신사나 서버 업체가 한 고객에게
// 주는 가장 큰 묶음이 보통 /48이라, /64를 바꿔 가며 시도하는 것은 network로 따로 센다.
function ipv6Client(ip: string): LoginClient {
  // The URL parser gives one canonical spelling, e.g. [2001:db8::1].
  const [head, tail] = new URL(`http://[${ip}]`).hostname.slice(1, -1).split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const zeros = tail === undefined ? [] : Array<string>(8 - left.length - right.length).fill('0')
  const groups = [...left, ...zeros, ...right]
  return { id: groups.slice(0, 4).join(':'), network: groups.slice(0, 3).join(':') }
}
