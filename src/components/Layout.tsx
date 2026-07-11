import { Outlet } from 'react-router-dom'
import Nav from './Nav'
import Footer from './Footer'
import { useAuth } from '@/lib/auth'

/**
 * Banner for someone who is signed in but whose email isn't on the member
 * roster (role 'guest'). They keep public access; this explains why member
 * features aren't showing and lets them sign out.
 */
function NonMemberBanner() {
  const { session, role, signOut } = useAuth()
  if (!session || role !== 'guest') return null
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-800" data-print-hide>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm">
        <span>
          You're signed in, but this email isn't on the club member roster yet —
          ask an officer to add it. You can still browse the public pages.
        </span>
        <button onClick={() => signOut()} className="font-semibold underline underline-offset-4">
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function Layout() {
  return (
    <div className="min-h-full flex flex-col">
      <Nav />
      <NonMemberBanner />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
