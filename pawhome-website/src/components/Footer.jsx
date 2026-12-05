import { Link } from 'react-router-dom'
import PawLogo from './PawLogo'

const columns = [
  {
    title: 'Quick Links',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Our Programs', to: '/programs' },
      { label: 'Adopt a Pet', to: '/adopt' },
      { label: 'News & Stories', to: '/news' },
      { label: 'Contact', to: '/partnerships' },
    ],
  },
  {
    title: 'Get Involved',
    links: [
      { label: 'Volunteer', to: '/help' },
      { label: 'Foster a Pet', to: '/help' },
      { label: 'Donate', to: '/#donate' },
      { label: 'Partner With Us', to: '/partnerships' },
      { label: 'Events', to: '/news' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Pet Care Guides', to: '/health' },
      { label: 'Report Cruelty', to: '/help' },
      { label: 'Spay & Neuter Info', to: '/programs' },
      { label: 'FAQ', to: '/help' },
      { label: 'Annual Reports', to: '/news' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <PawLogo className="h-9 w-9" />
              <span className="text-xl font-bold text-white tracking-tight">
                SAG<span className="text-brand-500">IP</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed">
              A community-driven animal welfare organization rescuing,
              rehabilitating, and rehoming animals in need since 2026.
            </p>
            <div className="mt-5 flex gap-3">
              {['Facebook', 'Instagram', 'Twitter', 'YouTube'].map((s) => (
                <a
                  key={s}
                  href="#top"
                  className="rounded-full bg-ink-800 px-3 py-1.5 text-xs font-semibold hover:bg-brand-500 hover:text-white transition-colors"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-white font-bold mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm hover:text-brand-400 transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-ink-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>© 2026 SAGIP Animal Welfare — Norzagaray, Bulacan. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#top" className="hover:text-brand-400 transition-colors">Privacy Policy</a>
            <a href="#top" className="hover:text-brand-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
