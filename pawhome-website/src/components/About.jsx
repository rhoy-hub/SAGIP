import { Link } from 'react-router-dom'

const stats = [
  { value: '12,000+', label: 'Animals Rescued' },
  { value: '3,500+', label: 'Successful Adoptions' },
  { value: '800+', label: 'Spay & Neuter Surgeries' },
  { value: '150+', label: 'Active Volunteers' },
]

export default function About() {
  return (
    <section id="about" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative">
            <img
              src="/images/about-dogs.jpg"
              alt="Volunteers with rescued dogs"
              className="rounded-3xl shadow-2xl w-full h-[420px] object-cover"
            />
            <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-brand-500 text-white rounded-2xl px-6 py-5 shadow-xl">
              <p className="text-3xl font-extrabold">Since 2026</p>
              <p className="text-sm font-semibold opacity-90">Serving the community</p>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-600 mb-3">
              About SAGIP
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-900 leading-tight">
              A Second Chance for Every Stray
            </h2>
            <p className="mt-5 text-ink-700 leading-relaxed">
              SAGIP is a community-driven animal welfare organization
              dedicated to rescuing, rehabilitating, and rehoming abandoned
              dogs and cats. We believe no animal should suffer on the
              streets when a loving family is waiting to be found.
            </p>
            <p className="mt-4 text-ink-700 leading-relaxed">
              Beyond rescue, we run low-cost spay and neuter clinics,
              promote responsible pet ownership, and respond to animal
              cruelty cases across the region.
            </p>
            <Link
              to="/programs"
              className="mt-8 inline-block rounded-full bg-ink-900 px-7 py-3 text-sm font-bold text-white hover:bg-brand-600 transition-colors"
            >
              Explore Our Programs
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl bg-brand-50 border border-brand-100 p-6 text-center hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <p className="text-3xl sm:text-4xl font-extrabold text-brand-600">{s.value}</p>
              <p className="mt-1 text-sm font-semibold text-ink-700">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
