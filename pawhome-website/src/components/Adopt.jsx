import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const levelColors = {
  1: 'bg-green-100 text-green-700',
  2: 'bg-amber-100 text-amber-700',
  3: 'bg-red-100 text-red-700',
}
const levelLabels = { 1: 'Healthy', 2: 'Needs Care', 3: 'Urgent' }

export default function Adopt({ limit, showPost = false, compact = false }) {
  const { getPets, currentUser } = useAuth()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPets()
      .then(setPets)
      .catch(() => setPets([]))
      .finally(() => setLoading(false))
  }, [getPets])

  const shown = limit ? pets.slice(0, limit) : pets

  return (
    <section id="adopt" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-bold uppercase tracking-widest text-brand-600 mb-3">
              Adopt a Pet
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-900">
              Meet Your New Best Friend
            </h2>
            <p className="mt-4 text-ink-700">
              These rescues are vaccinated, spayed/neutered, and ready for
              a loving home. Click a pet to start your adoption application.
            </p>
          </div>
          <div className="flex gap-3">
            {showPost && (
              <Link
                to={currentUser ? '/post-pet' : '/login'}
                state={currentUser ? undefined : { from: '/post-pet' }}
                className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-600 transition-colors"
              >
                + Post a Pet
              </Link>
            )}
            {limit && pets.length > limit && (
              <Link
                to="/adopt"
                className="rounded-full border-2 border-ink-900 px-6 py-2.5 text-sm font-bold text-ink-900 hover:bg-ink-900 hover:text-white transition-colors"
              >
                View All Pets
              </Link>
            )}
          </div>
        </div>

        {loading ? (
          <p className="mt-12 text-center text-ink-700 font-semibold">Loading pets...</p>
        ) : shown.length === 0 ? (
          <p className="mt-12 text-center text-ink-700">No pets available right now. Check back soon!</p>
        ) : (
          <div className={`mt-12 grid gap-6 ${compact ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {shown.map((pet) => (
              <article
                key={pet.id}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
              >
                <Link to={`/adopt/${pet.id}`} className="block relative overflow-hidden h-64">
                  <img
                    src={pet.img}
                    alt={pet.name}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink-800">
                    {pet.type}
                  </span>
                  <span className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold ${levelColors[pet.healthLevel] || levelColors[1]}`}>
                    {levelLabels[pet.healthLevel] || 'Healthy'}
                  </span>
                </Link>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-ink-900">{pet.name}</h3>
                    <span className="text-sm font-semibold text-brand-600">{pet.age}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-700">{pet.breed}{pet.gender ? ` · ${pet.gender}` : ''}</p>
                  {pet.location && (
                    <p className="mt-1 text-xs font-semibold text-ink-700">📍 {pet.location}</p>
                  )}
                  <span className="mt-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {pet.tag}
                  </span>
                  <Link
                    to={`/adopt/${pet.id}`}
                    className="mt-4 block w-full rounded-full bg-ink-900 py-2.5 text-center text-sm font-bold text-white hover:bg-brand-600 transition-colors"
                  >
                    Adopt {pet.name}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
