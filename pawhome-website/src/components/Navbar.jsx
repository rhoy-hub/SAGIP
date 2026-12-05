import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import AccountDrawer from './AccountDrawer'
import PawLogo from './PawLogo'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Programs', to: '/programs' },
  { label: 'Adopt', to: '/adopt' },
  { label: 'Health Guide', to: '/health' },
  { label: 'Help', to: '/help' },
  { label: 'News', to: '/news' },
  { label: 'Partnerships', to: '/partnerships' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { currentUser } = useAuth()

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <Link to="/" className="flex items-center gap-2 group">
          <PawLogo className="h-9 w-9 transition-transform duration-300 group-hover:rotate-12" />
          <span className="text-xl font-bold text-ink-900 tracking-tight">
            SAG<span className="text-brand-500">IP</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive ? 'text-brand-600' : 'text-ink-700 hover:text-brand-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <a
            href="/#donate"
            className="rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white shadow hover:bg-brand-600 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            DONATE
          </a>

          {currentUser ? (
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              {currentUser.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className="text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Admin
                </NavLink>
              )}
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-ink-800 max-w-[120px] truncate">{currentUser.name}</span>
                <button
                  onClick={() => setDrawerOpen((v) => !v)}
                  title="My Account"
                  className="h-9 w-9 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-extrabold hover:bg-brand-600 transition-colors overflow-hidden ring-2 ring-brand-100"
                >
                  {currentUser.avatar ? (
                    <img src={currentUser.avatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    currentUser.name.charAt(0).toUpperCase()
                  )}
                </button>
              </div>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="rounded-full border-2 border-brand-500 px-5 py-2 text-sm font-bold text-brand-600 hover:bg-brand-500 hover:text-white transition-all"
            >
              Sign In
            </NavLink>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          {currentUser && (
            <button
              onClick={() => setDrawerOpen((v) => !v)}
              title="My Account"
              className="h-9 w-9 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-extrabold overflow-hidden"
            >
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                currentUser.name.charAt(0).toUpperCase()
              )}
            </button>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="p-2 text-ink-800"
            aria-label="Toggle menu"
          >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden bg-white border-t px-4 py-4 space-y-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className="block text-ink-800 font-semibold hover:text-brand-600"
            >
              {l.label}
            </NavLink>
          ))}
          <a
            href="/#donate"
            onClick={() => setOpen(false)}
            className="inline-block rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white"
          >
            DONATE
          </a>
          {currentUser ? (
            <div className="pt-2 border-t space-y-2">
              {currentUser.role === 'admin' && (
                <NavLink to="/admin" onClick={() => setOpen(false)} className="block font-bold text-brand-600">
                  Admin Dashboard
                </NavLink>
              )}
              <NavLink to="/profile" onClick={() => setOpen(false)} className="block font-bold text-ink-800">
                My Profile
              </NavLink>
              <button onClick={() => { setOpen(false); setDrawerOpen(true) }} className="block font-bold text-red-500">
                Logout ({currentUser.name})
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={() => setOpen(false)}
              className="inline-block rounded-full border-2 border-brand-500 px-5 py-2 text-sm font-bold text-brand-600"
            >
              Sign In
            </NavLink>
          )}
        </div>
      )}

    </header>

    <AccountDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
