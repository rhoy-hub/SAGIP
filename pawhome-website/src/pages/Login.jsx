import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { FIREBASE_READY } from '../config'
import PawLogo from '../components/PawLogo'

export default function Login() {
  const { googleSignIn, firebaseSignIn, adminLogin, adminSignup, passwordLogin, currentUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [mode, setMode] = useState('google') // 'google' | 'password' | 'signup' | 'admin' | 'adminSignup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [adminName, setAdminName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (currentUser) navigate(from, { replace: true })
  }, [currentUser, from, navigate])

  if (currentUser) return null

  const handleGoogle = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError('Please enter a valid Gmail address.')
    setBusy(true)
    try {
      await googleSignIn({ name, email })
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleFirebase = async () => {
    setError('')
    setBusy(true)
    try {
      await firebaseSignIn()
      navigate(from, { replace: true })
    } catch (err) {
      const code = err.code || ''
      if (!code.includes('popup-closed') && code !== 'auth/cancelled-popup-request')
        setError(err.message || 'Google sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleAdminSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (!adminName.trim()) return setError('Please enter your name.')
    if (!adminEmail.trim()) return setError('Please enter a username or email.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    setBusy(true)
    try {
      await adminSignup(adminName.trim(), adminEmail.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handlePassword = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) return setError('Enter your email.')
    if (!password) return setError('Enter your password.')
    setBusy(true)
    try {
      await passwordLogin(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid Gmail address.')
    setBusy(true)
    try {
      await googleSignIn({ name: name.trim(), email: email.trim() })
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleAdmin = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const ok = await adminLogin(adminEmail, password)
    setBusy(false)
    if (!ok) return setError('Invalid admin credentials.')
    navigate('/admin', { replace: true })
  }

  return (
    <section className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <PawLogo className="h-10 w-10" />
            <span className="text-xl font-bold text-ink-900">
              SAG<span className="text-brand-500">IP</span>
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-extrabold text-ink-900">
            {mode === 'google'
              ? 'Sign in to continue'
              : mode === 'password'
                ? 'Sign in with Password'
                : mode === 'signup'
                  ? 'Create Account'
                  : mode === 'admin'
                    ? 'Admin Login'
                    : 'Create Admin Account'}
          </h1>
          <p className="mt-2 text-sm text-ink-700">
            {mode === 'google'
              ? 'Sign in with your Google account to apply for adoption.'
              : mode === 'password'
                ? 'Sign in with the email and password on your account.'
                : mode === 'signup'
                  ? 'Create a SAGIP account with your name and Gmail.'
                  : mode === 'admin'
                    ? 'Restricted access for SAGIP administrators.'
                    : 'Create a new administrator account (for testing).'}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          {mode === 'google' ? (
            <form onSubmit={handleGoogle} className="space-y-4">
              {FIREBASE_READY ? (
                <button
                  type="button"
                  onClick={handleFirebase}
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 py-3 font-semibold text-ink-800 hover:border-brand-400 hover:bg-brand-50 transition-colors disabled:opacity-60"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  {busy ? 'Signing in...' : 'Continue with Google'}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 py-3 font-semibold text-ink-800 hover:border-brand-400 hover:bg-brand-50 transition-colors disabled:opacity-60"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  {busy ? 'Signing in...' : 'Continue with Google'}
                </button>
              )}
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <div className="flex-1 border-t" /> or sign in manually <div className="flex-1 border-t" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Gmail Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {FIREBASE_READY
                    ? 'Or sign in manually with your name and Gmail.'
                    : 'No account yet? One will be created automatically.'}
                </p>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60"
              >
                {busy ? 'Signing in...' : FIREBASE_READY ? 'Sign In with Email' : 'Sign In / Create Account'}
              </button>
              <div className="text-center">
                <Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                  Forgot password?
                </Link>
              </div>
            </form>
          ) : mode === 'password' ? (
            <form onSubmit={handlePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div className="text-center space-y-1">
                <Link to="/forgot-password" className="block text-sm font-semibold text-brand-600 hover:text-brand-700">
                  Forgot password?
                </Link>
                <button type="button" onClick={() => { setMode('signup'); setError('') }}
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                  New here? Create account →
                </button>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60"
              >
                {busy ? 'Signing in...' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => { setMode('google'); setError('') }}
                className="w-full text-center text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                ← Back to Google sign in
              </button>
            </form>
          ) : mode === 'signup' ? (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Gmail Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent" />
                <p className="mt-1 text-xs text-gray-500">Or sign in manually with your name and Gmail.</p>
              </div>
              <button type="submit" disabled={busy}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
                {busy ? 'Creating...' : 'Create Account'}
              </button>
              <button type="button" onClick={() => { setMode('password'); setError('') }}
                className="w-full text-center text-sm font-semibold text-brand-600 hover:text-brand-700">
                Already have an account? Sign in →
              </button>
            </form>
          ) : mode === 'admin' ? (
            <form onSubmit={handleAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Username or Email</label>
                <input
                  type="text"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@sagip.ph"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-ink-900 py-3 font-bold text-white hover:bg-ink-800 transition-colors disabled:opacity-60"
              >
                {busy ? 'Logging in...' : 'Login as Admin'}
              </button>
              <button
                type="button"
                onClick={() => { setMode('adminSignup'); setError('') }}
                className="w-full text-center text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Create admin account →
              </button>
              <div className="text-center">
                <Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                  Forgot password?
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Full Name</label>
                <input
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Admin Name"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Username or Email</label>
                <input
                  type="text"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="adminpawhome.123"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="min. 6 characters"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-ink-900 py-3 font-bold text-white hover:bg-ink-800 transition-colors disabled:opacity-60"
              >
                {busy ? 'Creating...' : 'Create Admin Account'}
              </button>
            </form>
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={() => {
              setMode(mode === 'google' ? 'admin' : mode === 'admin' ? 'adminSignup' : mode === 'adminSignup' ? 'password' : mode === 'password' ? 'signup' : 'google')
              setError('')
            }}
            className="mt-6 w-full text-center text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {mode === 'google'
              ? 'Admin login →'
              : mode === 'admin'
                ? '← Back to user sign in'
                : mode === 'adminSignup'
                  ? 'User password sign in →'
                  : mode === 'password'
                    ? 'Create account →'
                    : '← Back to Google sign in'}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Default admin: <span className="font-mono">admin@sagip.ph / pawhome2026</span>
          <br />
          or create your own via <span className="font-semibold text-brand-600">Admin login → Create admin account</span>
        </p>
      </div>
    </section>
  )
}
