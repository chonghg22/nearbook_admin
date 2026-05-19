import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { createServerClient } from '@/lib/supabase/server'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session?.user) {
    redirect('/login')
  }

  const allowedSupabaseUserIds = (process.env.ADMIN_ALLOWED_SUPABASE_USER_IDS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  const allowedEmails = (process.env.ADMIN_ALLOWED_EMAILS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)

  const email = session.user.email ?? ''
  const userId = session.user.id

  if (allowedSupabaseUserIds.length > 0) {
    if (!allowedSupabaseUserIds.includes(userId)) {
      redirect(`/login?unauthorized=1&user_id=${encodeURIComponent(userId)}`)
    }
  } else if (allowedEmails.length > 0) {
    if (!email || !allowedEmails.includes(email.toLowerCase())) {
      redirect(`/login?unauthorized=1&user_id=${encodeURIComponent(userId)}`)
    }
  }

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 lg:flex-row">
        <Sidebar email={email} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
