import Link from 'next/link'
import { BrandMark } from './brand-mark'
import { LogoutButton } from './logout-button'

const items = [
  { href: '/', label: '대시보드' },
  { href: '/notices', label: '공지 관리' },
  { href: '/feedback', label: '피드백 관리' },
  { href: '/operations', label: '운영 액션' },
  { href: '/users', label: '사용자 조회' },
  { href: '/libraries', label: '도서관 조회' },
]

export function Sidebar({ username }: { username: string }) {
  return (
    <aside className="flex w-full flex-col justify-between rounded-[28px] bg-white p-5 shadow-panel lg:w-72">
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-stone-500">NearBook</div>
            <div className="text-lg font-semibold text-ink">Admin Console</div>
          </div>
        </div>

        <nav className="space-y-2">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-2xl px-4 py-3 text-sm font-medium text-ink transition hover:bg-moss/45"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <div className="text-sm text-stone-600">{username}</div>
        <LogoutButton />
      </div>
    </aside>
  )
}
