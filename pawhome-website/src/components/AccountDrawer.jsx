import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, User, Settings, Lock, LogOut, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const menuItems = [
  { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/profile', label: 'Account Settings', icon: Settings },
  { to: '/forgot-password', label: 'Change Password', icon: Lock },
]

export default function AccountDrawer({ open, onClose }) {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  useEffect(() => { setConfirmLogout(false) }, [open])

  if (!currentUser) return null

  const initials = (currentUser.name || '?').charAt(0).toUpperCase()

  const go = (to) => {
    onClose()
    navigate(to)
  }

  const handleLogout = async () => {
    await logout()
    setConfirmLogout(false)
    onClose()
    navigate('/')
  }

  const isActive = (to) => location.pathname === to

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 h-[100dvh] w-[85vw] max-w-[320px] md:w-[300px] lg:w-[320px] bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.15)] flex flex-col overflow-y-auto overflow-x-hidden transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ boxSizing: 'border-box' }}
      >
        {/* Profile header */}
        <div className="bg-[#F28C28] px-5 py-5 shrink-0">
          <div className="flex items-center gap-4">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt=""
                className="h-[54px] w-[54px] rounded-full object-cover border-2 border-white/60 shrink-0"
              />
            ) : (
              <div className="h-[54px] w-[54px] rounded-full bg-white/25 border-2 border-white/60 flex items-center justify-center text-xl font-extrabold text-white shrink-0">
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/80">My Account</p>
              <p className="text-[15px] font-extrabold text-white truncate leading-tight">{currentUser.name}</p>
              <p className="text-xs text-white/80 truncate">{currentUser.email}</p>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 rounded-full p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation menu */}
        <nav className="py-2 shrink-0">
          {menuItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <button
                key={item.label}
                onClick={() => go(item.to)}
                className={`w-full flex items-center gap-3 px-5 h-12 text-[15px] font-semibold transition-colors ${
                  active
                    ? 'bg-brand-50 text-brand-700 border-l-4 border-brand-500'
                    : 'text-ink-800 hover:bg-gray-100 border-l-4 border-transparent'
                }`}
              >
                <Icon size={19} className={active ? 'text-brand-600' : 'text-ink-700'} />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Logout section */}
        <div className="pt-2 pb-4 shrink-0">
          <div className="mx-5 border-t border-gray-200" />
          <button
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center gap-3 px-5 h-12 text-[15px] font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Logout confirmation modal */}
      {confirmLogout && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmLogout(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-extrabold text-ink-900">Log out?</h3>
            <p className="mt-2 text-sm text-ink-700">Are you sure you want to log out of your account?</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmLogout(false)}
                className="flex-1 rounded-xl border-2 border-gray-300 py-2.5 font-bold text-ink-800 hover:border-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 rounded-xl bg-red-600 py-2.5 font-bold text-white hover:bg-red-700 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
