import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const healthLevels = [
  { value: 1, label: 'Level 1 – Healthy / Minor', desc: 'Pet is healthy or has minor issues manageable at home with basic care.' },
  { value: 2, label: 'Level 2 – Needs Vet Care', desc: 'Pet has treatable conditions that need a veterinarian.' },
  { value: 3, label: 'Level 3 – Critical / Emergency', desc: 'Pet is in serious condition and needs urgent veterinary attention.' },
]

const inputCls = 'w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent'

const breedGroups = [
  { label: 'Dog Breeds', breeds: ['Mixed Breed', 'Aspin', 'Asong', 'Askal', 'Puspin', 'Beagle', 'Bichon Frise', 'Chihuahua', 'Corgi', 'Dachshund', 'German Shepherd', 'Golden Retriever', 'Labrador', 'Pomeranian', 'Poodle', 'Pug', 'Rottweiler', 'Shih Tzu', 'Siberian Husky', 'Terrier', 'Pitbull', 'Maltese', 'Samoyed', 'Akita', 'Chow Chow', 'Alaskan Malamute', 'Border Collie', 'French Bulldog', 'Great Dane', 'Jack Russell', 'Papillon', 'Sheltie', 'Newfoundland', 'Saint Bernard', 'Doberman'] },
  { label: 'Cat Breeds', breeds: ['Domestic Shorthair', 'Domestic Longhair', 'Kalasang Pusa (Native PH)', 'Pusang Pinoy', 'Calico', 'Philippine Bobtail', 'Manila Cat', 'Persian', 'Siamese', 'Maine Coon', 'Bengal', 'Scottish Fold', 'British Shorthair', 'Ragdoll', 'Sphynx', 'American Shorthair', 'Exotic Shorthair', 'Birman', 'Bombay', 'Burmese', 'Chartreux', 'Devon Rex', 'Egyptian Mau', 'Havana Brown', 'Korat', 'LaPerm', 'Manx', 'Munchkin', 'Nebelung', 'Ocicat', 'Peterbald', 'Russian Blue', 'Savannah', 'Selkirk Rex', 'Singapura', 'Snowshoe', 'Somali', 'Tonkinese', 'Turkish Angora', 'Turkish Van'] },
]

const barangays = [
  'Bangkal', 'Baraka', 'Bigte', 'Bitungol', 'Friendship Village Resources (FVR)',
  'Matictic', 'Minuyan', 'Partida', 'Pinagtulayan', 'Poblacion',
  'San Lorenzo', 'San Mateo', 'Tigbe',
]

export default function PostPet() {
  const { currentUser, loading, createPet } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', type: 'Dog', breed: '', age: '', gender: '', tag: '', description: '',
    healthLevel: 1, healthNotes: '', location: '',
  })
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) {
    return <section className="min-h-screen flex items-center justify-center"><p className="font-semibold text-ink-700">Loading...</p></section>
  }
  if (!currentUser) return <Navigate to="/login" state={{ from: '/post-pet' }} replace />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const setType = (e) => {
    setForm((f) => ({ ...f, type: e.target.value }))
  }

  const onImage = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required.'
    if (!form.location.trim()) errs.location = 'Location is required.'
    if (!image) errs.image = 'Please upload a photo.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return
    setBusy(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('type', form.type)
      fd.append('breed', form.breed)
      fd.append('age', form.age)
      fd.append('gender', form.gender)
      fd.append('tag', form.tag)
      fd.append('description', form.description)
      fd.append('healthLevel', form.healthLevel)
      fd.append('healthNotes', form.healthNotes)
      fd.append('location', form.location)
      fd.append('image', image)
      const pet = await createPet(fd)
      navigate(`/adopt/${pet.id}`)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="min-h-screen bg-gray-50 py-24 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-ink-900">Post a Pet for Adoption</h1>
          <p className="mt-2 text-ink-700">
            Spotted a stray or have an animal to rehome? Post it here — an admin will review and approve it before it appears on the Adopt page.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Pet Name *</label>
              <input value={form.name} onChange={set('name')} placeholder="e.g. Buddy" className={inputCls} />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Type *</label>
              <select value={form.type} onChange={setType} className={inputCls}>
                <option>Dog</option>
                <option>Cat</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Breed</label>
              <select value={form.breed} onChange={set('breed')} className={inputCls}>
                <option value="">Select breed...</option>
                {breedGroups.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.breeds.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Age</label>
              <input value={form.age} onChange={set('age')} placeholder="e.g. 1 year" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Gender</label>
              <select value={form.gender} onChange={set('gender')} className={inputCls}>
                <option value="">Select gender...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Location *</label>
              <select value={form.location} onChange={set('location')} className={inputCls}>
                <option value="">Select barangay...</option>
                {barangays.map((b) => (
                  <option key={b} value={`${b}, Norzagaray, Bulacan`}>{b}, Norzagaray</option>
                ))}
              </select>
              {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Tagline</label>
              <input value={form.tag} onChange={set('tag')} placeholder="e.g. Good with kids" className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-1">Photo *</label>
            <input type="file" accept="image/*" onChange={onImage} className="w-full text-sm text-ink-700" />
            {imagePreview && (
              <img src={imagePreview} alt="preview" className="mt-3 h-40 w-40 rounded-2xl object-cover" />
            )}
            {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-1">Description</label>
            <textarea value={form.description} onChange={set('description')} rows={3}
              placeholder="Tell us about the pet's personality, condition, and why it needs a home..."
              className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-2">Health Level</label>
            <div className="space-y-2">
              {healthLevels.map((l) => (
                <label key={l.value}
                  className={`flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-colors ${
                    form.healthLevel === l.value ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <input type="radio" name="healthLevel" value={l.value}
                    checked={form.healthLevel === l.value}
                    onChange={() => setForm((f) => ({ ...f, healthLevel: l.value }))}
                    className="mt-1" />
                  <span>
                    <span className="block font-bold text-ink-900">{l.label}</span>
                    <span className="block text-sm text-ink-700">{l.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-1">Health Notes</label>
            <textarea value={form.healthNotes} onChange={set('healthNotes')} rows={2}
              placeholder="e.g. Has minor skin irritation, needs vet check..."
              className={inputCls} />
          </div>

          {submitError && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">
              {submitError}
            </p>
          )}

          <div className="flex gap-3">
            <button type="submit" disabled={busy}
              className="flex-1 rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
              {busy ? 'Posting...' : 'Post for Adoption'}
            </button>
            <Link to="/adopt" className="rounded-xl border-2 border-gray-300 px-6 py-3 font-bold text-ink-800 hover:border-brand-500 transition-colors">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  )
}
