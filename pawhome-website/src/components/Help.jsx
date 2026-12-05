import { Link } from 'react-router-dom'

const ways = [
  {
    img: '/images/help-volunteer.jpg',
    title: 'Volunteer',
    desc: 'Walk dogs, clean kennels, help at events, or join our rescue teams in the field. Every hour counts.',
    cta: 'Join as Volunteer',
  },
  {
    img: '/images/help-foster.jpg',
    title: 'Foster a Pet',
    desc: 'Open your home temporarily to a rescue who needs extra care. We provide food, supplies, and support.',
    cta: 'Become a Foster',
  },
  {
    img: '/images/help-donate.jpg',
    title: 'Donate',
    desc: 'Your gift funds food, medicine, shelter repairs, and emergency rescues. Even small amounts save lives.',
    cta: 'Make a Donation',
  },
]

export default function Help() {
  return (
    <section id="help" className="py-20 lg:py-28 bg-ink-900 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-400 mb-3">
            How You Can Help
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Three Ways to Change a Life
          </h2>
          <p className="mt-4 text-gray-300">
            You don\'t need to be an expert — just willing to care.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-8">
          {ways.map((w) => (
            <article
              key={w.title}
              className="group relative overflow-hidden rounded-3xl bg-ink-800 hover:bg-ink-700 transition-colors duration-300"
            >
              <div className="h-52 overflow-hidden">
                <img
                  src={w.img}
                  alt={w.title}
                  className="h-full w-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all duration-500"
                />
              </div>
              <div className="p-7">
                <h3 className="text-2xl font-bold">{w.title}</h3>
                <p className="mt-3 text-gray-300 leading-relaxed">{w.desc}</p>
                <Link
                  to="/help"
                  className="mt-5 inline-flex items-center text-sm font-bold text-brand-400 hover:text-brand-300"
                >
                  {w.cta}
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
