import { Link } from 'react-router-dom'
import { Stethoscope, Store, GraduationCap, Building2, Globe, Truck } from 'lucide-react'
import CTA from '../components/CTA'

const partners = [
  {
    icon: Stethoscope,
    title: 'Veterinary Clinics',
    desc: 'Partner clinics provide discounted checkups, vaccinations, and emergency care for rescued animals.',
  },
  {
    icon: Store,
    title: 'Pet Supply Stores',
    desc: 'Donate food, medicines, and supplies — or host adoption events in your store.',
  },
  {
    icon: GraduationCap,
    title: 'Schools & Universities',
    desc: 'Student organizations can run fundraisers, volunteer programs, and awareness campaigns.',
  },
  {
    icon: Building2,
    title: 'Corporate Sponsors',
    desc: 'Sponsor a rescue mission, fund a medical case, or adopt a shelter dog as your mascot.',
  },
  {
    icon: Globe,
    title: 'Online Communities',
    desc: 'Social media groups and forums help us reach more adopters and foster families.',
  },
  {
    icon: Truck,
    title: 'Transport & Logistics',
    desc: 'Help us move animals between shelters, vets, and forever homes safely.',
  },
]

export default function Partnerships() {
  return (
    <main className="pt-16">
      <section className="bg-ink-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-400 mb-3">Partnerships</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold">Partner With SAGIP</h1>
          <p className="mt-4 max-w-2xl mx-auto text-gray-300">
            We work with clinics, businesses, schools, and communities to save more lives.
            Join us — every partnership makes a difference.
          </p>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((p) => (
              <div key={p.title} className="rounded-2xl border border-gray-100 bg-gray-50 p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
                <p.icon size={30} className="text-brand-500" />
                <h3 className="mt-4 text-lg font-extrabold text-ink-900">{p.title}</h3>
                <p className="mt-2 text-sm text-ink-700">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-50">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-extrabold text-ink-900">Become a Partner</h2>
          <p className="mt-3 text-ink-700">
            Reach out to us at <span className="font-bold text-brand-600">partners@sagip.ph</span> or
            fill out our volunteer form to get started.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link to="/help" className="rounded-full bg-ink-900 px-6 py-3 font-bold text-white hover:bg-brand-600 transition-colors">
              Get Involved
            </Link>
            <Link to="/health" className="rounded-full border-2 border-ink-900 px-6 py-3 font-bold text-ink-900 hover:bg-ink-900 hover:text-white transition-colors">
              Vet Directory
            </Link>
          </div>
        </div>
      </section>

      <CTA />
    </main>
  )
}
