import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import PawLogo from '../components/PawLogo'

export default function ForgotPassword() {
  const { forgotPassword, verifyOtp, resetPassword } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1 email, 2 otp, 3 new password, 4 done
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError('Enter a valid email address.')
    setBusy(true)
    try {
      const res = await forgotPassword(email)
      if (res.devOtp) setDevOtp(res.devOtp)
      setStep(2)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async (code) => {
    const otpCode = (code ?? otp).trim()
    if (otpCode.length !== 6 || busy) return
    setError('')
    setBusy(true)
    try {
      const { resetToken } = await verifyOtp(email, otpCode)
      setResetToken(resetToken)
      setStep(3)
    } catch (err) {
      setError(err.message)
      setOtp('')
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      await resetPassword(resetToken, password)
      setStep(4)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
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
          <h1 className="mt-6 text-2xl font-extrabold text-ink-900">Reset Password</h1>
          <p className="mt-2 text-sm text-ink-700">
            {step === 1 && 'Enter your account email to receive a 6-digit code.'}
            {step === 2 && `We sent a code to ${email}`}
            {step === 3 && 'Create your new password.'}
            {step === 4 && 'Your password has been updated.'}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-2 w-10 rounded-full ${step >= n ? 'bg-brand-500' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          {step === 1 && (
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Code'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={(e) => { e.preventDefault(); handleVerify() }} className="space-y-4">
              {devOtp && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                  <strong>Dev mode:</strong> email not configured. Your code is{' '}
                  <span className="font-mono font-bold">{devOtp}</span> (also in server console).
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">6-Digit Code</label>
                <input
                  value={otp}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 6)
                    setOtp(v)
                    if (v.length === 6) handleVerify(v)
                  }}
                  placeholder="123456"
                  inputMode="numeric"
                  autoFocus
                  disabled={busy}
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-center text-2xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-60"
                />
                {busy && (
                  <p className="mt-2 text-center text-sm font-semibold text-brand-600 animate-pulse">
                    Verifying code...
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={busy || otp.length !== 6}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60"
              >
                {busy ? 'Verifying...' : 'Verify Code'}
              </button>
              <button
                type="button"
                onClick={() => { setStep(1); setOtp(''); setError('') }}
                className="w-full text-center text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                ← Use a different email
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="min. 6 characters"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-800 mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="repeat password"
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60"
              >
                {busy ? 'Saving...' : 'Update Password'}
              </button>
            </form>
          )}

          {step === 4 && (
            <div className="text-center">
              <div className="text-5xl mb-4">✅</div>
              <p className="text-ink-700">Your password was changed successfully.</p>
              <button
                onClick={() => navigate('/login')}
                className="mt-6 w-full rounded-xl bg-ink-900 py-3 font-bold text-white hover:bg-ink-800 transition-colors"
              >
                Back to Sign In
              </button>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <p className="mt-6 text-center">
          <Link to="/login" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
