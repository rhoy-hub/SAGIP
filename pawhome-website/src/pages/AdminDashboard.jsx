import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ContentEditor from '../components/admin/ContentEditor'
import CalendarTab from '../components/admin/CalendarTab'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  available: 'bg-green-100 text-green-700',
}

const petStatusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  available: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

const levelLabels = { 1: 'Healthy', 2: 'Needs Care', 3: 'Urgent' }
const levelColors = { 1: 'bg-green-100 text-green-700', 2: 'bg-amber-100 text-amber-700', 3: 'bg-red-100 text-red-700' }

const emptyVet = { name: '', clinic: '', location: '', phone: '', services: '' }

export default function AdminDashboard() {
  const {
    currentUser, loading, adminData, reviewApplication, refreshAdmin, logout,
    getAdminPets, setPetStatus, deletePet,
    getVets, createVet, deleteVet,
    getAdminUsers, deleteUser,
  } = useAuth()
  const [tab, setTab] = useState('applications') // applications | pets | users | vets | content
  const [filter, setFilter] = useState('all')
  const [petFilter, setPetFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [pets, setPets] = useState([])
  const [vets, setVets] = useState([])
  const [users, setUsers] = useState([])
  const [vetForm, setVetForm] = useState(emptyVet)
  const [vetError, setVetError] = useState('')
  const [vetBusy, setVetBusy] = useState(false)

  useEffect(() => {
    if (currentUser?.role === 'admin') refreshAdmin()
  }, [currentUser, refreshAdmin])

  useEffect(() => {
    if (currentUser?.role !== 'admin') return
    if (tab === 'pets') getAdminPets().then(setPets).catch(() => {})
    if (tab === 'vets') getVets().then(setVets).catch(() => {})
    if (tab === 'users') getAdminUsers().then(setUsers).catch(() => {})
  }, [currentUser, tab, getAdminPets, getVets, getAdminUsers])

  const applications = adminData.applications

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-ink-700 font-semibold">Loading...</p>
      </section>
    )
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return <Navigate to="/login" replace />
  }

  const filtered = filter === 'all' ? applications : applications.filter((a) => a.status === filter)
  const pending = applications.filter((a) => a.status === 'pending').length
  const approved = applications.filter((a) => a.status === 'approved').length
  const rejected = applications.filter((a) => a.status === 'rejected').length
  const pendingPets = pets.filter((p) => p.status === 'pending').length

  const stats = [
    { label: 'Total Applications', value: applications.length, color: 'text-ink-900' },
    { label: 'Pending Review', value: pending, color: 'text-amber-600' },
    { label: 'Approved', value: approved, color: 'text-green-600' },
    { label: 'Rejected', value: rejected, color: 'text-red-600' },
    { label: 'Pending Pet Posts', value: pendingPets, color: 'text-brand-600' },
    { label: 'Registered Users', value: adminData.userCount, color: 'text-brand-600' },
  ]

  const filteredPets = petFilter === 'all' ? pets : pets.filter((p) => p.status === petFilter)

  const handlePetStatus = async (id, status) => {
    await setPetStatus(id, status)
    setPets(await getAdminPets())
  }

  const handleDeletePet = async (id) => {
    await deletePet(id)
    setPets(await getAdminPets())
  }

  const handleAddVet = async (e) => {
    e.preventDefault()
    setVetError('')
    if (!vetForm.name || !vetForm.clinic || !vetForm.location) {
      setVetError('Name, clinic and location are required.')
      return
    }
    setVetBusy(true)
    try {
      await createVet(vetForm)
      setVetForm(emptyVet)
      setVets(await getVets())
    } catch (err) {
      setVetError(err.message)
    } finally {
      setVetBusy(false)
    }
  }

  const handleDeleteVet = async (id) => {
    await deleteVet(id)
    setVets(await getVets())
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their applications?')) return
    try {
      await deleteUser(id)
      setUsers(await getAdminUsers())
    } catch (err) {
      alert(err.message)
    }
  }

  const tabs = [
    { id: 'applications', label: 'Applications' },
    { id: 'pets', label: 'Pet Posts' },
    { id: 'users', label: 'Users' },
    { id: 'vets', label: 'Vets' },
    { id: 'content', label: 'Site Content' },
    { id: 'calendar', label: 'Calendar' },
  ]

  return (
    <section className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-ink-900">SAGIP Admin Panel</h1>
            <p className="text-sm text-ink-700">Welcome, {currentUser.name}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/" className="rounded-full border-2 border-gray-300 px-5 py-2 text-sm font-bold text-ink-800 hover:border-brand-500 hover:text-brand-600 transition-colors">
              View Site
            </Link>
            <button onClick={logout}
              className="rounded-full bg-ink-900 px-5 py-2 text-sm font-bold text-white hover:bg-red-600 transition-colors">
              Logout
            </button>
          </div>
        </div>

        <div className="mt-8 grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow p-4 space-y-1">
              {tabs.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`w-full text-left rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                    tab === t.id ? 'bg-brand-500 text-white' : 'text-ink-800 hover:bg-gray-100'
                  }`}>
                  {t.label}
                </button>
              ))}
            </div>
          </aside>

          {/* Main */}
          <div className="lg:col-span-3 space-y-6">
            {tab === 'applications' && (
              <>
                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {stats.map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl shadow p-5 text-center">
                      <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
                      <p className="mt-1 text-xs font-semibold text-ink-700">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Filter tabs */}
                <div className="flex gap-2 flex-wrap">
                  {['all', 'pending', 'approved', 'rejected'].map((f) => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${
                        filter === f ? 'bg-brand-500 text-white' : 'bg-white text-ink-800 hover:bg-brand-50 border border-gray-200'
                      }`}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Applications table */}
                <div className="bg-white rounded-2xl shadow overflow-hidden">
                  {filtered.length === 0 ? (
                    <p className="p-10 text-center text-ink-700">No applications found.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-ink-900 text-white">
                          <tr>
                            <th className="px-5 py-4 font-bold">Applicant</th>
                            <th className="px-5 py-4 font-bold">Pet</th>
                            <th className="px-5 py-4 font-bold">Date</th>
                            <th className="px-5 py-4 font-bold">Status</th>
                            <th className="px-5 py-4 font-bold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((app) => (
                            <tr key={app.id} className="border-t border-gray-100 hover:bg-gray-50">
                              <td className="px-5 py-4">
                                <p className="font-bold text-ink-900">{app.userName}</p>
                                <p className="text-xs text-ink-700">{app.userEmail}</p>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <img src={app.petImg} alt={app.petName} className="h-10 w-10 rounded-lg object-cover" />
                                  <span className="font-semibold text-ink-800">{app.petName}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-ink-700">
                                {new Date(app.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-4">
                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[app.status]}`}>
                                  {app.status}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button onClick={() => setSelected(app)}
                                  className="rounded-full bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100 transition-colors">
                                  Review
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'pets' && (
              <div className="bg-white rounded-2xl shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h2 className="font-extrabold text-ink-900">Pet Posts ({pets.length})</h2>
                  <div className="flex gap-2 flex-wrap">
                    {['all', 'pending', 'available', 'rejected'].map((f) => (
                      <button key={f} onClick={() => setPetFilter(f)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                          petFilter === f ? 'bg-brand-500 text-white' : 'bg-gray-100 text-ink-800 hover:bg-brand-50'
                        }`}>
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                {filteredPets.length === 0 ? (
                  <p className="p-10 text-center text-ink-700">No pets found.</p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredPets.map((p) => (
                      <div key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-4">
                        <img src={p.img} alt={p.name} className="h-14 w-14 rounded-xl object-cover" />
                        <div className="flex-1">
                          <p className="font-bold text-ink-900">{p.name} <span className="text-xs font-semibold text-ink-700">({p.type} · {p.breed})</span></p>
                          <p className="text-xs text-ink-700">{p.location} · by {p.posterName}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${levelColors[p.healthLevel]}`}>
                          {levelLabels[p.healthLevel]}
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${petStatusStyles[p.status] || 'bg-gray-100 text-ink-700'}`}>
                          {p.status}
                        </span>
                        <div className="flex gap-2 flex-wrap">
                          {p.status === 'pending' && (
                            <>
                              <button onClick={() => handlePetStatus(p.id, 'available')}
                                className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-green-700 transition-colors">
                                Approve
                              </button>
                              <button onClick={() => handlePetStatus(p.id, 'rejected')}
                                className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700 transition-colors">
                                Reject
                              </button>
                            </>
                          )}
                          {p.status === 'rejected' && (
                            <button onClick={() => handlePetStatus(p.id, 'available')}
                              className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-green-700 transition-colors">
                              Approve
                            </button>
                          )}
                          {p.status === 'available' && (
                            <button onClick={() => handlePetStatus(p.id, 'rejected')}
                              className="rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                              Reject
                            </button>
                          )}
                          <button onClick={() => handleDeletePet(p.id)}
                            className="rounded-full bg-gray-100 px-4 py-1.5 text-xs font-bold text-ink-700 hover:bg-red-50 hover:text-red-600 transition-colors">
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'users' && (
              <div className="bg-white rounded-2xl shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="font-extrabold text-ink-900">Registered Users ({users.length})</h2>
                </div>
                {users.length === 0 ? (
                  <p className="p-10 text-center text-ink-700">No users found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-ink-900 text-white">
                        <tr>
                          <th className="px-5 py-4 font-bold">User</th>
                          <th className="px-5 py-4 font-bold">Email</th>
                          <th className="px-5 py-4 font-bold">Phone</th>
                          <th className="px-5 py-4 font-bold">Role</th>
                          <th className="px-5 py-4 font-bold">Joined</th>
                          <th className="px-5 py-4 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                {u.avatar ? (
                                  <img src={u.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                                ) : (
                                  <div className="h-9 w-9 rounded-full bg-brand-500 text-white flex items-center justify-center text-sm font-extrabold">
                                    {u.name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span className="font-bold text-ink-900">{u.name}</span>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-ink-700">{u.email}</td>
                            <td className="px-5 py-4 text-ink-700">{u.phone || '—'}</td>
                            <td className="px-5 py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-bold ${u.role === 'admin' ? 'bg-ink-900 text-white' : 'bg-brand-100 text-brand-700'}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-ink-700">{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td className="px-5 py-4 text-right">
                              {u.role !== 'admin' && u.id !== currentUser.id && (
                                <button onClick={() => handleDeleteUser(u.id)}
                                  className="rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'vets' && (
              <div className="space-y-6">
                {/* Add vet form */}
                <form onSubmit={handleAddVet} className="bg-white rounded-2xl shadow p-6">
                  <h2 className="font-extrabold text-ink-900 mb-4">Add Vet / Clinic</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <input placeholder="Vet name *" value={vetForm.name} onChange={(e) => setVetForm({ ...vetForm, name: e.target.value })}
                      className="rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    <input placeholder="Clinic name *" value={vetForm.clinic} onChange={(e) => setVetForm({ ...vetForm, clinic: e.target.value })}
                      className="rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    <input placeholder="Location *" value={vetForm.location} onChange={(e) => setVetForm({ ...vetForm, location: e.target.value })}
                      className="rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    <input placeholder="Phone" value={vetForm.phone} onChange={(e) => setVetForm({ ...vetForm, phone: e.target.value })}
                      className="rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    <input placeholder="Services (comma separated)" value={vetForm.services} onChange={(e) => setVetForm({ ...vetForm, services: e.target.value })}
                      className="sm:col-span-2 rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  {vetError && <p className="mt-3 text-sm font-semibold text-red-600">{vetError}</p>}
                  <button type="submit" disabled={vetBusy}
                    className="mt-4 rounded-xl bg-brand-500 px-6 py-2.5 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
                    {vetBusy ? 'Adding...' : 'Add Vet'}
                  </button>
                </form>

                {/* Vets list */}
                <div className="bg-white rounded-2xl shadow overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="font-extrabold text-ink-900">Vets ({vets.length})</h2>
                  </div>
                  {vets.length === 0 ? (
                    <p className="p-10 text-center text-ink-700">No vets added yet.</p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {vets.map((v) => (
                        <div key={v.id} className="flex items-center gap-4 px-6 py-4">
                          <div className="flex-1">
                            <p className="font-bold text-ink-900">{v.clinic}</p>
                            <p className="text-sm text-ink-700">{v.name} · 📍 {v.location} · 📞 {v.phone}</p>
                            {v.services && <p className="text-xs text-ink-700">{v.services}</p>}
                          </div>
                          <button onClick={() => handleDeleteVet(v.id)}
                            className="rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'content' && <ContentEditor />}

            {tab === 'calendar' && <CalendarTab />}
          </div>
        </div>
      </div>

      {/* Review modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-ink-900">Application Review</h2>
                <p className="text-sm text-ink-700">{selected.userName} → {selected.petName}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-gray-400 hover:text-ink-900">×</button>
            </div>

            <div className="mt-6 grid sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Email:</span> {selected.userEmail}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Phone:</span> {selected.answers.phone}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Address:</span> {selected.answers.address}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Civil Status:</span> {selected.answers.civilStatus}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Household:</span> {selected.answers.householdSize} member(s)</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Home Type:</span> {selected.answers.homeType}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Other Pets:</span> {selected.answers.hasOtherPets}</div>
              <div className="rounded-xl bg-gray-50 p-4"><span className="font-bold text-ink-700">Submitted:</span> {new Date(selected.createdAt).toLocaleString()}</div>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="font-bold text-ink-700 mb-1">Why adopt?</p>
                <p className="text-ink-800">{selected.answers.reason}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="font-bold text-ink-700 mb-1">Pet experience</p>
                <p className="text-ink-800">{selected.answers.experience}</p>
              </div>
            </div>

            {selected.status === 'pending' && (
              <div className="mt-6 flex gap-3">
                <button
                  onClick={async () => { await reviewApplication(selected.id, 'approved'); setSelected(null) }}
                  className="flex-1 rounded-xl bg-green-600 py-3 font-bold text-white hover:bg-green-700 transition-colors"
                >
                  ✓ Approve Adoption
                </button>
                <button
                  onClick={async () => { await reviewApplication(selected.id, 'rejected'); setSelected(null) }}
                  className="flex-1 rounded-xl bg-red-600 py-3 font-bold text-white hover:bg-red-700 transition-colors"
                >
                  ✗ Reject
                </button>
              </div>
            )}
            {selected.status !== 'pending' && (
              <p className="mt-6 text-center text-sm font-bold text-ink-700">
                This application has already been <span className={statusStyles[selected.status].split(' ')[1]}>{selected.status}</span>.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
