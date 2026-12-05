import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const defaultPrograms = [
  {
    img: '/images/program-rescue.jpg',
    title: 'Rescue & Rehabilitation',
    desc: 'Our field teams respond to distress calls, rescue injured and abandoned animals, and nurse them back to health at our shelter.',
  },
  {
    img: '/images/program-spay.jpg',
    title: 'Spay & Neuter Clinic',
    desc: 'Low-cost sterilization programs to control the stray population and give every litter a chance at a home.',
  },
  {
    img: '/images/program-shelter.jpg',
    title: 'Shelter & Adoption',
    desc: 'A safe, clean shelter where rescued pets receive love and care until they find their forever families.',
  },
  {
    img: '/images/program-education.jpg',
    title: 'Community Education',
    desc: 'Workshops and school programs teaching kindness, responsible pet care, and how to report animal cruelty.',
  },
]

export default function Programs() {
  const [programs, setPrograms] = useState(defaultPrograms)

  useEffect(() => {
    fetch('/api/content/programs')
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.data) && d.data.length) setPrograms(d.data) })
      .catch(() => {})
  }, [])

  return (
    <section id="programs" className="py-20 lg:py-28 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600 mb-3">
            Our Programs
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-900">
            How We Make a Difference
          </h2>
          <p className="mt-4 text-ink-700">
            Four pillars drive our mission — from the streets to the clinic
            to the classroom.
          </p>
        </div>

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {programs.map((p) => (
            <article
              key={p.title}
              className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >
              <div className="overflow-hidden h-48">
                <img
                  src={p.img}
                  alt={p.title}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-ink-900 group-hover:text-brand-600 transition-colors">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm text-ink-700 leading-relaxed">{p.desc}</p>
                <Link
                  to="/help"
                  className="mt-4 inline-flex items-center text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Learn more
                  <svg className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                  </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
