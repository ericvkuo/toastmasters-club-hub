import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { club, pickLocale } from '@/lib/config'
import { useLocale } from '@/lib/i18n'
import { useAuth } from '@/lib/auth'
import Logo from './Logo'

/** Nav items. Labels are bilingual but generic (not club-specific). */
const NAV_ITEMS: { to: string; en: string; zh: string }[] = [
  { to: '/', en: 'Home', zh: '首頁' },
  { to: '/agenda', en: 'Agenda', zh: '議程' },
  { to: '/officers', en: 'Officers', zh: '幹部' },
  { to: '/members', en: 'Members', zh: '會員' },
  { to: '/join', en: 'Join', zh: '加入我們' },
]

function LocaleToggle() {
  const { locale, setLocale, locales, label } = useLocale()
  if (locales.length < 2) return null
  return (
    <div className="inline-flex items-center rounded-full border border-brand-ink/15 p-0.5">
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
            l === locale ? 'bg-brand text-white' : 'text-brand-ink/60 hover:text-brand'
          }`}
          aria-pressed={l === locale}
        >
          {label(l)}
        </button>
      ))}
    </div>
  )
}

function AuthLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { locale } = useLocale()
  const { authEnabled, role, session, signOut } = useAuth()
  if (!authEnabled) return null

  const linkCls =
    'flex items-center min-h-11 px-3 py-2 rounded-md text-sm font-medium text-brand-ink/70 transition-colors hover:text-brand hover:bg-brand/5'

  if (role === 'guest') {
    // Logged-in non-member (email not on the roster) → offer sign out, not sign in.
    if (session) {
      return (
        <button
          className={linkCls + ' w-full text-left'}
          onClick={() => {
            signOut()
            onNavigate?.()
          }}
        >
          {pickLocale(locale, 'Sign out', '登出')}
        </button>
      )
    }
    return (
      <NavLink to="/login" className={linkCls} onClick={onNavigate}>
        {pickLocale(locale, 'Sign in', '登入')}
      </NavLink>
    )
  }
  return (
    <>
      {role === 'officer' && (
        <NavLink to="/admin" className={linkCls} onClick={onNavigate}>
          {pickLocale(locale, 'Admin', '管理')}
        </NavLink>
      )}
      <NavLink to="/me" className={linkCls} onClick={onNavigate}>
        {pickLocale(locale, 'My Dashboard', '我的後台')}
      </NavLink>
      <button
        className={linkCls + ' w-full text-left'}
        onClick={() => {
          signOut()
          onNavigate?.()
        }}
      >
        {pickLocale(locale, 'Sign out', '登出')}
      </button>
    </>
  )
}

export default function Nav() {
  const { locale } = useLocale()
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center min-h-11 px-3 border-b-2 text-sm font-medium transition-colors ${
      isActive
        ? 'border-brand-accent text-brand'
        : 'border-transparent text-brand-ink/70 hover:text-brand'
    }`

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center min-h-11 px-3 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-brand/5 text-brand' : 'text-brand-ink/70 hover:bg-brand/5 hover:text-brand'
    }`

  return (
    <header
      className="sticky top-0 z-40 border-b border-brand-ink/10 bg-brand-surface/85 backdrop-blur"
      data-print-hide
    >
      <nav className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <NavLink to="/" className="flex items-center gap-3 min-w-0">
            <Logo className="h-10 w-10 flex-shrink-0" />
            <div className="min-w-0">
              <div className="font-heading font-bold leading-tight truncate text-brand">
                {club.identity.shortNameEn}
              </div>
              {club.identity.nameZh && (
                <div className="text-xs text-brand-muted leading-tight truncate">
                  {club.identity.nameZh}
                </div>
              )}
            </div>
          </NavLink>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {pickLocale(locale, item.en, item.zh)}
              </NavLink>
            ))}
            <AuthLinks />
            <div className="ml-2 pl-2 border-l border-brand-ink/10">
              <LocaleToggle />
            </div>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-md text-brand-ink/70 hover:bg-brand/5"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden space-y-1 border-t border-brand-ink/10 bg-brand-surface py-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={mobileLinkClass}
                onClick={() => setOpen(false)}
              >
                {pickLocale(locale, item.en, item.zh)}
              </NavLink>
            ))}
            <AuthLinks onNavigate={() => setOpen(false)} />
            <div className="px-3 pt-2 pb-1">
              <LocaleToggle />
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
