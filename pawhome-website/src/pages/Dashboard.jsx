import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

export default function Dashboard() {
  const { currentUser, loading, getMyApplications, refreshMine } = useAuth()
  const apps = getMyApplications()

  useEffect(() => {
    if (currentUser?.role === 'user') refreshMine()
  }, [currentUser, refreshMine])

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <p className="text-ink-700 font-semibold">Loading...</p>
      </section>
    )
  }

  if (!currentUser) {
    return (
      <section className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center bg-white rounded-3xl shadow-lg p-10 max-w-md">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-xl font-extrabold text-ink-900">Sign in required</h1>
          <p className="mt-2 text-ink-700">Please sign in to view your adoption applications.</p>
          <Link to="/login" state={{ from: '/dashboard' }}
            className="mt-6 inline-block rounded-full bg-brand-500 px-8 py-3 font-bold text-white hover:bg-brand-600 transition-colors">
            Sign In
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-gray-50 py-24 px-4">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-brand-500 text-white flex items-center justify-center text-xl font-extrabold">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-ink-900">{currentUser.name}</h1>
            <p className="text-sm text-ink-700">{currentUser.email}</p>
          </div>
        </div>

        <h2 className="mt-10 text-xl font-extrabold text-ink-900">My Adoption Applications</h2>

        {apps.length === 0 ? (
          <div className="mt-6 bg-white rounded-3xl shadow p-10 text-center">
            <p className="text-ink-700">You haven't applied to adopt any pet yet.</p>
            <Link to="/" className="mt-4 inline-block rounded-full bg-brand-500 px-8 py-3 font-bold text-white hover:bg-brand-600 transition-colors">
              Browse Pets
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {apps.map((app) => (
              <div key={app.id} className="bg-white rounded-2xl shadow p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                <img src={app.petImg} alt={app.petName} className="h-20 w-20 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-extrabold text-ink-900">{app.petName}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[app.status]}`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-700">
                    Applied on {new Date(app.createdAt).toLocaleDateString()}
                  </p>
                  {app.status === 'approved' && (
                    <p className="mt-2 text-sm font-semibold text-green-700">
                      🎉 Approved! Our team will contact you to finalize the adoption.
                    </p>
                  )}
                  {app.status === 'rejected' && (
                    <p className="mt-2 text-sm font-semibold text-red-600">
                      Application not approved. You may re-apply after 30 days.
                    </p>
                  )}
                </div>
                <Link
                  to={`/adopt/${app.petId}`}
                  className="shrink-0 rounded-full border-2 border-brand-500 px-5 py-2 text-sm font-bold text-brand-600 hover:bg-brand-500 hover:text-white transition-colors"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
