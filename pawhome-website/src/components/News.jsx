import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const defaultArticles = [
  {
    img: '/images/news-1.jpg',
    date: 'Nov 28, 2026',
    category: 'Rescue',
    title: 'Record 200 Animals Rescued During Typhoon Season',
    excerpt: 'Our field teams worked around the clock to evacuate animals from flooded areas and temporary shelters.',
  },
  {
    img: '/images/news-2.jpg',
    date: 'Nov 15, 2026',
    category: 'Adoption',
    title: 'Adoption Drive Finds Homes for 45 Pets in One Weekend',
    excerpt: 'Partnering with local malls, our biggest adoption event yet matched dozens of rescues with forever families.',
  },
  {
    img: '/images/news-3.jpg',
    date: 'Nov 02, 2026',
    category: 'Clinic',
    title: 'Free Spay & Neuter Camp Serves 300 Community Cats',
    excerpt: 'Volunteer veterinarians and students came together for a weekend clinic in the urban barangay.',
  },
]

export default function News() {
  const [articles, setArticles] = useState(defaultArticles)

  useEffect(() => {
    fetch('/api/content/news')
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.data) && d.data.length) setArticles(d.data) })
      .catch(() => {})
  }, [])

  return (
    <section id="news" className="py-20 lg:py-28 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600 mb-3">
            News & Stories
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-900">
            Latest from SAGIP
          </h2>
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-8">
          {articles.map((a) => (
            <article
              key={a.title}
              className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >
              <div className="overflow-hidden h-52">
                <img
                  src={a.img}
                  alt={a.title}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="rounded-full bg-brand-100 px-3 py-1 text-brand-700">{a.category}</span>
                  <span className="text-ink-700">{a.date}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-ink-900 leading-snug group-hover:text-brand-600 transition-colors">
                  {a.title}
                </h3>
                <p className="mt-2 text-sm text-ink-700 leading-relaxed">{a.excerpt}</p>
                <Link
                  to="/news"
                  className="mt-4 inline-flex items-center text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Read more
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
