import 'server-only'
import { isIP } from 'node:net'

/**
 * 로그인 실패를 세는 접속자 구분값.
 *
 * CF-Connecting-IP는 Cloudflare가 방문자가 보낸 값을 덮어써서 넣는다. 모든 외부 요청이 Cloudflare
 * Tunnel로만 들어올 때만 믿을 수 있다(compose.yaml이 포트를 127.0.0.1에만 여는 이유). 포트를 밖에 열거나
 * 다른 프록시를 앞에 두면 이 값을 꾸밀 수 있으므로 여기도 함께 바꿔야 한다.
 * X-Forwarded-For는 방문자가 보낸 값이 섞이므로 쓰지 않는다. 값이 없거나 주소가 아니면 모두 한 접속자로 센다.
 */
export function loginClient(request: Request): string {
  const ip = request.headers.get('cf-connecting-ip')?.trim() ?? ''
  const version = isIP(ip)
  if (version === 4) return ip
  // 한 회선이 IPv6 /64 전체를 받으므로 앞의 네 묶음만 본다.
  if (version === 6 && !ip.includes('%')) return ipv6Network(ip)
  return 'unknown'
}

function ipv6Network(ip: string): string {
  // The URL parser gives one canonical spelling, e.g. [2001:db8::1].
  const [head, tail] = new URL(`http://[${ip}]`).hostname.slice(1, -1).split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const zeros = tail === undefined ? [] : Array<string>(8 - left.length - right.length).fill('0')
  return [...left, ...zeros, ...right].slice(0, 4).join(':')
}
