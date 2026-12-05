import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const initialForm = {
  address: '',
  phone: '',
  civilStatus: '',
  householdSize: '',
  homeType: '',
  hasOtherPets: '',
  reason: '',
  experience: '',
  agree: false,
}

const statusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

const levelInfo = {
  1: { label: 'Level 1 – Healthy', cls: 'bg-green-100 text-green-700', desc: 'Minor issues manageable at home with basic care.' },
  2: { label: 'Level 2 – Needs Vet Care', cls: 'bg-amber-100 text-amber-700', desc: 'Treatable condition — requires a veterinarian.' },
  3: { label: 'Level 3 – Critical', cls: 'bg-red-100 text-red-700', desc: 'Serious condition — urgent veterinary attention needed.' },
}

export default function AdoptPage() {
  const { id } = useParams()
  const { currentUser, loading, getPet, getVets, getApplicationForPet, submitApplication, refreshMine } = useAuth()
  const [pet, setPet] = useState(null)
  const [petLoading, setPetLoading] = useState(true)
  const [vets, setVets] = useState([])
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    getPet(id)
      .then(async (p) => {
        setPet(p)
        if (p?.location) {
          try { setVets(await getVets(p.location)) } catch { setVets([]) }
        }
      })
      .catch(() => setPet(null))
      .finally(() => setPetLoading(false))
  }, [id, getPet, getVets])

  useEffect(() => {
    if (currentUser?.role === 'user') refreshMine()
  }, [currentUser, refreshMine])

  if (petLoading) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <p className="font-semibold text-ink-700">Loading...</p>
      </section>
    )
  }

  if (!pet) {
    return (
      <section className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-ink-900">Pet not found</h1>
          <Link to="/adopt" className="mt-4 inline-block text-brand-600 font-bold">← Back to pets</Link>
        </div>
      </section>
    )
  }

  const existing = currentUser ? getApplicationForPet(pet.id) : null
  const lvl = levelInfo[pet.healthLevel] || levelInfo[1]

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const validate = () => {
    const errs = {}
    if (!form.address.trim()) errs.address = 'Required'
    if (!/^09\d{9}$|^\+63\d{10}$/.test(form.phone.replace(/\s/g, '')))
      errs.phone = 'Enter a valid PH mobile number (e.g. 09171234567)'
    if (!form.civilStatus) errs.civilStatus = 'Required'
    if (!form.householdSize) errs.householdSize = 'Required'
    if (!form.homeType) errs.homeType = 'Required'
    if (!form.hasOtherPets) errs.hasOtherPets = 'Required'
    if (form.reason.trim().length < 20) errs.reason = 'Please write at least 20 characters'
    if (form.experience.trim().length < 20) errs.experience = 'Please write at least 20 characters'
    if (!form.agree) errs.agree = 'You must agree to the adoption terms'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      await submitApplication(pet, { ...form })
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen bg-gray-50 py-24 px-4">
      <div className="mx-auto max-w-4xl">
        <Link to="/adopt" className="text-sm font-bold text-brand-600 hover:text-brand-700">
          ← Back to pets
        </Link>

        <div className="mt-6 grid md:grid-cols-5 gap-8">
          {/* Pet info */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-3xl shadow-lg overflow-hidden sticky top-24">
              <img src={pet.img} alt={pet.name} className="h-64 w-full object-cover" />
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-extrabold text-ink-900">{pet.name}</h1>
                  <span className="text-sm font-bold text-brand-600">{pet.age}</span>
                </div>
                <p className="mt-1 text-ink-700">{pet.breed} · {pet.type}{pet.gender ? ` · ${pet.gender}` : ''}</p>
                {pet.location && <p className="mt-1 text-sm font-semibold text-ink-700">📍 {pet.location}</p>}
                {pet.posterName && <p className="text-xs text-ink-700">Posted by {pet.posterName}</p>}
                <span className="mt-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {pet.tag}
                </span>

                {/* Health level */}
                <div className="mt-4 rounded-xl border border-gray-200 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Health Assessment</p>
                  <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${lvl.cls}`}>
                    {lvl.label}
                  </span>
                  <p className="mt-2 text-sm text-ink-700">{lvl.desc}</p>
                  {pet.healthNotes && (
                    <p className="mt-2 text-sm text-ink-800"><strong>Notes:</strong> {pet.healthNotes}</p>
                  )}
                  <Link to="/health" className="mt-2 inline-block text-xs font-bold text-brand-600 hover:underline">
                    View care guide →
                  </Link>
                </div>

                {pet.description && (
                  <p className="mt-4 text-sm text-ink-700">{pet.description}</p>
                )}

                {existing && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Application Status</p>
                    <span className={`mt-1 inline-block rounded-full px-4 py-1.5 text-sm font-bold ${statusStyles[existing.status]}`}>
                      {existing.status.charAt(0).toUpperCase() + existing.status.slice(1)}
                    </span>
                    {existing.status === 'approved' && (
                      <p className="mt-3 rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-semibold">
                        Congratulations! Your adoption of {pet.name} has been approved.
                        Our team will contact you at {currentUser.email} to finalize the process.
                      </p>
                    )}
                    {existing.status === 'rejected' && (
                      <p className="mt-3 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 font-semibold">
                        Your application was not approved this time. You may re-apply after 30 days
                        or contact us for feedback.
                      </p>
                    )}
                    {existing.status === 'pending' && (
                      <p className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700 font-semibold">
                        Under review by our admin team. We'll notify you once a decision is made.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Nearby vets */}
            {vets.length > 0 && (
              <div className="mt-6 bg-white rounded-3xl shadow-lg p-6">
                <h3 className="font-extrabold text-ink-900">Vets near {pet.location}</h3>
                <div className="mt-3 space-y-3">
                  {vets.slice(0, 3).map((v) => (
                    <div key={v.id} className="rounded-xl bg-gray-50 p-3 text-sm">
                      <p className="font-bold text-ink-900">{v.clinic}</p>
                      <p className="text-ink-700">{v.name} · 📞 {v.phone}</p>
                    </div>
                  ))}
                </div>
                <Link to="/health" className="mt-3 inline-block text-xs font-bold text-brand-600 hover:underline">
                  Find more vets →
                </Link>
              </div>
            )}
          </div>

          {/* Application form / gate */}
          <div className="md:col-span-3">
            {loading ? (
              <div className="bg-white rounded-3xl shadow-lg p-10 text-center text-ink-700 font-semibold">
                Loading...
              </div>
            ) : !currentUser ? (
              <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
                <div className="text-5xl mb-4">🔒</div>
                <h2 className="text-xl font-extrabold text-ink-900">Sign in to adopt {pet.name}</h2>
                <p className="mt-2 text-ink-700">
                  You need an account to submit an adoption application.
                  Sign in with your Google account to continue.
                </p>
                <Link
                  to="/login"
                  state={{ from: `/adopt/${pet.id}` }}
                  className="mt-6 inline-block rounded-full bg-brand-500 px-8 py-3 font-bold text-white hover:bg-brand-600 transition-colors"
                >
                  Sign In with Google
                </Link>
              </div>
            ) : existing ? (
              <div className="bg-white rounded-3xl shadow-lg p-8">
                <h2 className="text-xl font-extrabold text-ink-900">Application Submitted</h2>
                <p className="mt-2 text-ink-700">
                  Your application for <strong>{pet.name}</strong> was submitted on{' '}
                  {new Date(existing.createdAt).toLocaleDateString()}. Track its status on your dashboard.
                </p>
                <div className="mt-6 flex gap-3">
                  <Link
                    to="/dashboard"
                    className="rounded-full bg-ink-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-600 transition-colors"
                  >
                    Go to Dashboard
                  </Link>
                  <Link to="/adopt" className="rounded-full border-2 border-gray-300 px-6 py-2.5 text-sm font-bold text-ink-800 hover:border-brand-500 hover:text-brand-600 transition-colors">
                    Browse More Pets
                  </Link>
                </div>
              </div>
            ) : submitted ? (
              <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h2 className="text-xl font-extrabold text-ink-900">Application Submitted!</h2>
                <p className="mt-2 text-ink-700">
                  Thank you, {currentUser.name}. Our admin team will review your
                  application for <strong>{pet.name}</strong> and notify you of the decision.
                </p>
                <Link
                  to="/dashboard"
                  className="mt-6 inline-block rounded-full bg-brand-500 px-8 py-3 font-bold text-white hover:bg-brand-600 transition-colors"
                >
                  View My Applications
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-lg p-8 space-y-5">
                <div>
                  <h2 className="text-xl font-extrabold text-ink-900">Adoption Application</h2>
                  <p className="mt-1 text-sm text-ink-700">
                    Applying as <strong>{currentUser.name}</strong> ({currentUser.email})
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Complete Address *</label>
                    <input value={form.address} onChange={set('address')} placeholder="House/Unit No., Street, Barangay, City"
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    {errors.address && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.address}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Mobile Number *</label>
                    <input value={form.phone} onChange={set('phone')} placeholder="09171234567"
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    {errors.phone && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Civil Status *</label>
                    <select value={form.civilStatus} onChange={set('civilStatus')}
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                      <option value="">Select...</option>
                      <option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option>
                    </select>
                    {errors.civilStatus && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.civilStatus}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Household Size *</label>
                    <select value={form.householdSize} onChange={set('householdSize')}
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                      <option value="">Select...</option>
                      <option>Just me</option><option>2</option><option>3-4</option><option>5+</option>
                    </select>
                    {errors.householdSize && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.householdSize}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Type of Home *</label>
                    <select value={form.homeType} onChange={set('homeType')}
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                      <option value="">Select...</option>
                      <option>House with yard</option><option>House without yard</option><option>Apartment / Condo</option>
                    </select>
                    {errors.homeType && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.homeType}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-ink-800 mb-1">Other Pets at Home? *</label>
                    <select value={form.hasOtherPets} onChange={set('hasOtherPets')}
                      className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                      <option value="">Select...</option>
                      <option>Yes</option><option>No</option>
                    </select>
                    {errors.hasOtherPets && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.hasOtherPets}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-ink-800 mb-1">Why do you want to adopt {pet.name}? *</label>
                  <textarea rows={3} value={form.reason} onChange={set('reason')}
                    placeholder="Tell us about your motivation and how you plan to care for them..."
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  {errors.reason && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.reason}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-ink-800 mb-1">Experience with pets *</label>
                  <textarea rows={3} value={form.experience} onChange={set('experience')}
                    placeholder="Previous pets, knowledge of animal care, etc..."
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  {errors.experience && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.experience}</p>}
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.agree} onChange={set('agree')} className="mt-1 h-4 w-4 accent-brand-500" />
                  <span className="text-sm text-ink-700">
                    I agree to the <strong>Adoption Terms</strong>: provide proper food, shelter,
                    veterinary care, and a loving home for the rest of the animal's life.
                  </span>
                </label>
                {errors.agree && <p className="text-xs text-red-500 font-semibold">{errors.agree}</p>}

                {submitError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-brand-500 py-3.5 font-bold text-white text-lg hover:bg-brand-600 hover:scale-[1.01] transition-all disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
