import { Link } from 'react-router-dom'

export default function CTA() {
  return (
    <section id="donate" className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 bg-brand-500" />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, #fff 2px, transparent 2px), radial-gradient(circle at 80% 70%, #fff 2px, transparent 2px)",
          backgroundSize: '60px 60px',
        }}
      />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
          Ready to Make a Difference?
        </h2>
        <p className="mt-5 text-lg text-brand-50 max-w-2xl mx-auto">
          Every donation, every shared post, and every open home brings us
          closer to a world where no animal is left behind.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/partnerships"
            className="rounded-full bg-white px-9 py-4 text-base font-bold text-brand-600 shadow-xl hover:bg-brand-50 hover:scale-105 transition-all"
          >
            Donate Now
          </Link>
          <Link
            to="/help"
            className="rounded-full border-2 border-white px-9 py-4 text-base font-bold text-white hover:bg-white/10 transition-all"
          >
            Get Involved
          </Link>
        </div>
      </div>
    </section>
  )
}
