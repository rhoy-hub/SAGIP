import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section id="top" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img
        src="/images/hero-dog.jpg"
        alt="Happy dog"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900/80 via-ink-900/50 to-brand-600/30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center pt-16">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-brand-300">
          Animal Welfare Organization
        </p>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight drop-shadow-lg">
          Be Their Voice.
          <br />
          <span className="text-brand-400">Be Their Hope.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl text-gray-200">
          Every paw deserves a warm home, a full bowl, and a second chance.
          Join SAGIP in giving abandoned and neglected animals the care
          they deserve.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/adopt"
            className="rounded-full bg-brand-500 px-8 py-3.5 text-base font-bold text-white shadow-xl hover:bg-brand-600 hover:scale-105 transition-all"
          >
            Adopt a Pet
          </Link>
          <Link
            to="/help"
            className="rounded-full border-2 border-white/80 px-8 py-3.5 text-base font-bold text-white hover:bg-white hover:text-ink-900 transition-all"
          >
            How You Can Help
          </Link>
        </div>
      </div>

      <Link
        to="/about"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/80 animate-bounce"
        aria-label="Scroll down"
      >
        <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </Link>
    </section>
  )
}
