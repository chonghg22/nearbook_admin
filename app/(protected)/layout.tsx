import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { getAdminUsername } from '@/lib/admin-auth'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const username = await getAdminUsername()
  if (!username) redirect('/login')

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 lg:flex-row">
        <Sidebar username={username} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
