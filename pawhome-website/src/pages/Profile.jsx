import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Profile() {
  const { currentUser, loading, updateProfile, uploadAvatar } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(null)

  useEffect(() => {
    if (currentUser) {
      setForm({ name: currentUser.name || '', email: currentUser.email || '', phone: currentUser.phone || '' })
    }
  }, [currentUser])

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <p className="font-semibold text-ink-700">Loading...</p>
      </section>
    )
  }
  if (!currentUser) return <Navigate to="/login" replace />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.name.trim()) return setError('Name is required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email.')
    setBusy(true)
    try {
      await updateProfile({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() })
      setSuccess('Profile updated successfully!')
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const initials = (currentUser.name || '?').charAt(0).toUpperCase()
  const avatarSrc = avatarPreview || currentUser.avatar || null

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setAvatarPreview(URL.createObjectURL(file))
    setAvatarBusy(true)
    try {
      await uploadAvatar(file)
      setAvatarPreview(null)
      setSuccess('Profile photo updated!')
    } catch (err) {
      setAvatarPreview(null)
      setError(err.message)
    } finally {
      setAvatarBusy(false)
      e.target.value = ''
    }
  }

  return (
    <section className="min-h-screen bg-gray-50 py-24 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-500 to-brand-600 px-8 py-10 text-center">
            <div className="relative mx-auto h-20 w-20">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Profile" className="h-20 w-20 rounded-full object-cover border-4 border-white/40" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-white/20 border-4 border-white/40 flex items-center justify-center text-3xl font-extrabold text-white">
                  {initials}
                </div>
              )}
              <label className={`absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-white text-brand-600 flex items-center justify-center text-lg font-bold shadow cursor-pointer hover:bg-brand-50 transition-colors ${avatarBusy ? 'opacity-60 pointer-events-none' : ''}`}
                title="Change photo">
                {avatarBusy ? '…' : '+'}
                <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" disabled={avatarBusy} />
              </label>
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-white">{currentUser.name}</h1>
            <p className="text-brand-50 text-sm">{currentUser.email}</p>
            <span className={`mt-3 inline-block rounded-full px-4 py-1 text-xs font-bold ${
              currentUser.role === 'admin' ? 'bg-ink-900 text-white' : 'bg-white/20 text-white'
            }`}>
              {currentUser.role === 'admin' ? 'Administrator' : 'Member'}
            </span>
          </div>

          {/* Details / Edit */}
          <div className="p-8">
            {error && <p className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">{error}</p>}
            {success && <p className="mb-4 rounded-xl bg-green-50 border border-green-200 px-4 py-2.5 text-sm font-semibold text-green-700">{success}</p>}
            {!editing ? (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Full Name</p>
                    <p className="mt-1 font-semibold text-ink-900">{currentUser.name}</p>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Email</p>
                    <p className="mt-1 font-semibold text-ink-900 break-all">{currentUser.email}</p>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Phone</p>
                    <p className="mt-1 font-semibold text-ink-900">{currentUser.phone || 'Not set'}</p>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Account Type</p>
                    <p className="mt-1 font-semibold text-ink-900 capitalize">{currentUser.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setEditing(true); setError(''); setSuccess('') }}
                  className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors"
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-ink-800 mb-1">Full Name</label>
                  <input value={form.name} onChange={set('name')}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink-800 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={set('email')}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink-800 mb-1">Phone Number</label>
                  <input value={form.phone} onChange={set('phone')} placeholder="09171234567"
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={busy}
                    className="flex-1 rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
                    {busy ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => { setEditing(false); setError('') }}
                    className="flex-1 rounded-xl border-2 border-gray-300 py-3 font-bold text-ink-800 hover:border-gray-400 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
