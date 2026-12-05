import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const defaultLevels = [
  {
    level: 1,
    title: 'Level 1 – Healthy / Minor Issues',
    color: 'border-green-500',
    badge: 'bg-green-100 text-green-700',
    icon: '💚',
    steps: [
      'Keep the pet in a quiet, warm, and safe area.',
      'Provide fresh water and appropriate food for its age/type.',
      'Monitor for any changes in appetite, energy, or behavior.',
      'Basic first aid at home is usually enough for minor scrapes or colds.',
      'Schedule a routine checkup with a vet when possible.',
    ],
    tips: 'Most Level 1 cases can be managed at home with proper care, nutrition, and rest. Always watch for worsening symptoms.',
  },
  {
    level: 2,
    title: 'Level 2 – Treatable / Needs Vet Care',
    color: 'border-amber-500',
    badge: 'bg-amber-100 text-amber-700',
    icon: '🟡',
    steps: [
      'Do NOT attempt home treatment — bring the pet to a veterinarian.',
      'Keep the pet calm, hydrated, and away from other animals.',
      'Bring any notes on symptoms, duration, and what the pet has eaten.',
      'Follow the vet\'s prescribed medication and dosage exactly.',
      'Return for follow-up visits until the vet clears the pet.',
    ],
    tips: 'Level 2 conditions are treatable but require professional diagnosis. Early vet care prevents complications.',
  },
  {
    level: 3,
    title: 'Level 3 – Critical / Emergency',
    color: 'border-red-500',
    badge: 'bg-red-100 text-red-700',
    icon: '🔴',
    steps: [
      'Go to the NEAREST veterinarian or animal emergency clinic IMMEDIATELY.',
      'Keep the pet warm, quiet, and do not give food or water if unconscious.',
      'Transport safely — use a carrier or blanket to prevent injury.',
      'Call ahead so the clinic can prepare for emergency intake.',
      'Be prepared for hospitalization, surgery, or intensive care costs.',
    ],
    tips: 'Level 3 is life-threatening. Every minute counts — do not delay and do not wait for the condition to improve on its own.',
  },
]

export default function Health() {
  const { getVets } = useAuth()
  const [levels, setLevels] = useState(defaultLevels)
  const [location, setLocation] = useState('')
  const [vets, setVets] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/content/health')
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.data) && d.data.length) setLevels(d.data) })
      .catch(() => {})
  }, [])

  const search = async (e) => {
    e.preventDefault()
    setLoading(true)
    setSearched(true)
    try {
      setVets(await getVets(location.trim() || undefined))
    } catch {
      setVets([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="pt-16">
      {/* Header */}
      <section className="bg-ink-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-400 mb-3">Animal Health Guide</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold">Know the Level. Know the Steps.</h1>
          <p className="mt-4 max-w-2xl mx-auto text-gray-300">
            Every animal we rescue is assessed by health level. Here is the step-by-step
            procedure for each level — and how to find a vet near you.
          </p>
        </div>
      </section>

      {/* Levels */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {levels.map((l) => (
            <div key={l.level} className={`rounded-3xl border-l-8 ${l.color} bg-gray-50 p-8`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <span className="text-4xl">{l.icon}</span>
                <div>
                  <h2 className="text-2xl font-extrabold text-ink-900">{l.title}</h2>
                  <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${l.badge}`}>
                    Level {l.level}
                  </span>
                </div>
              </div>
              <ol className="mt-6 space-y-3">
                {l.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-ink-800">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm font-semibold text-ink-700">
                💡 {l.tips}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Vet finder */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-ink-900">Find a Vet Near You</h2>
            <p className="mt-2 text-ink-700">Enter your location to see partner veterinary clinics.</p>
          </div>

          <form onSubmit={search} className="flex gap-3 max-w-xl mx-auto">
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Norzagaray, Bulacan, Calumpit"
              className="flex-1 rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button type="submit" disabled={loading}
              className="rounded-xl bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {searched && !loading && (
            <div className="mt-10 grid sm:grid-cols-2 gap-5">
              {vets.length === 0 ? (
                <p className="col-span-full text-center text-ink-700">No vets found for that location.</p>
              ) : (
                vets.map((v) => (
                  <div key={v.id} className="bg-white rounded-2xl shadow p-6">
                    <h3 className="text-lg font-extrabold text-ink-900">{v.clinic}</h3>
                    <p className="text-sm font-semibold text-brand-600">{v.name}</p>
                    <p className="mt-2 text-sm text-ink-700">📍 {v.location}</p>
                    {v.phone && <p className="text-sm text-ink-700">📞 {v.phone}</p>}
                    {v.services && <p className="mt-2 text-xs text-ink-700">Services: {v.services}</p>}
                  </div>
                ))
              )}
            </div>
          )}

          <p className="mt-10 text-center text-sm text-ink-700">
            Are you a veterinarian? <Link to="/partnerships" className="font-bold text-brand-600 hover:underline">Partner with us →</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
