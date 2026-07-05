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
    <div className="flex items-center gap-1 text-sm">
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={`px-2 py-1 rounded ${
            l === locale ? 'bg-white text-brand font-semibold' : 'text-white/80 hover:text-white'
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
  const { authEnabled, role, signOut } = useAuth()
  if (!authEnabled) return null

  const linkCls = 'block px-3 py-2 rounded-md text-sm font-medium text-white/90 hover:bg-white/10'

  if (role === 'guest') {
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
    `block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-white text-brand' : 'text-white/90 hover:bg-white/10'
    }`

  return (
    <header className="bg-brand text-white shadow" data-print-hide>
      <nav className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <NavLink to="/" className="flex items-center gap-3 min-w-0">
            <Logo className="h-10 w-10 flex-shrink-0" />
            <div className="min-w-0">
              <div className="font-heading font-bold leading-tight truncate">
                {club.identity.shortNameEn}
              </div>
              {club.identity.nameZh && (
                <div className="text-xs text-white/80 leading-tight truncate">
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
            <div className="ml-2 pl-2 border-l border-white/20">
              <LocaleToggle />
            </div>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded hover:bg-white/10"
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
          <div className="md:hidden pb-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {pickLocale(locale, item.en, item.zh)}
              </NavLink>
            ))}
            <AuthLinks onNavigate={() => setOpen(false)} />
            <div className="pt-2">
              <LocaleToggle />
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
