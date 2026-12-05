import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

const defaults = {
  news: [
    { img: '/images/news-1.jpg', date: 'Nov 28, 2026', category: 'Rescue', title: 'Record 200 Animals Rescued During Typhoon Season', excerpt: 'Our field teams worked around the clock to evacuate animals from flooded areas and temporary shelters.' },
    { img: '/images/news-2.jpg', date: 'Nov 15, 2026', category: 'Adoption', title: 'Adoption Drive Finds Homes for 45 Pets in One Weekend', excerpt: 'Partnering with local malls, our biggest adoption event yet matched dozens of rescues with forever families.' },
    { img: '/images/news-3.jpg', date: 'Nov 02, 2026', category: 'Clinic', title: 'Free Spay & Neuter Camp Serves 300 Community Cats', excerpt: 'Volunteer veterinarians and students came together for a weekend clinic in the urban barangay.' },
  ],
  programs: [
    { img: '/images/program-rescue.jpg', title: 'Rescue & Rehabilitation', desc: 'Our field teams respond to distress calls, rescue injured and abandoned animals, and nurse them back to health at our shelter.' },
    { img: '/images/program-spay.jpg', title: 'Spay & Neuter Clinic', desc: 'Low-cost sterilization programs to control the stray population and give every litter a chance at a home.' },
    { img: '/images/program-shelter.jpg', title: 'Shelter & Adoption', desc: 'A safe, clean shelter where rescued pets receive love and care until they find their forever families.' },
    { img: '/images/program-education.jpg', title: 'Community Education', desc: 'Workshops and school programs teaching kindness, responsible pet care, and how to report animal cruelty.' },
  ],
  health: [
    {
      level: 1, title: 'Level 1 – Healthy / Minor Issues', color: 'border-green-500',
      badge: 'bg-green-100 text-green-700', icon: '💚',
      steps: [
        'Keep the pet in a quiet, warm, and safe area.',
        'Provide fresh water and appropriate food for its age/type.',
        'Monitor for any changes in appetite, energy, or behavior.',
        'Basic first aid at home is usually enough for minor scrapes or colds.',
        'Schedule a routine checkup with a vet when possible.',
      ],
      tips: 'Most Level 1 cases can be managed at home with proper care, nutrition, and rest. Always watch for worsening symptoms.',
    },
    {
      level: 2, title: 'Level 2 – Treatable / Needs Vet Care', color: 'border-amber-500',
      badge: 'bg-amber-100 text-amber-700', icon: '🟡',
      steps: [
        'Do NOT attempt home treatment — bring the pet to a veterinarian.',
        'Keep the pet calm, hydrated, and away from other animals.',
        'Bring any notes on symptoms, duration, and what the pet has eaten.',
        "Follow the vet's prescribed medication and dosage exactly.",
        'Return for follow-up visits until the vet clears the pet.',
      ],
      tips: 'Level 2 conditions are treatable but require professional diagnosis. Early vet care prevents complications.',
    },
    {
      level: 3, title: 'Level 3 – Critical / Emergency', color: 'border-red-500',
      badge: 'bg-red-100 text-red-700', icon: '🔴',
      steps: [
        'Go to the NEAREST veterinarian or animal emergency clinic IMMEDIATELY.',
        'Keep the pet warm, quiet, and do not give food or water if unconscious.',
        'Transport safely — use a carrier or blanket to prevent injury.',
        'Call ahead so the clinic can prepare for emergency intake.',
        'Be prepared for hospitalization, surgery, or intensive care costs.',
      ],
      tips: 'Level 3 is life-threatening. Every minute counts — do not delay and do not wait for the condition to improve on its own.',
    },
  ],
}

const inputCls = 'w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500'
const labelCls = 'block text-xs font-bold uppercase tracking-wide text-ink-700 mb-1'

function ImagePicker({ value, onChange, onUpload }) {
  const [busy, setBusy] = useState(false)
  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const url = await onUpload(file)
      onChange(url)
    } catch (err) {
      alert(err.message)
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }
  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={value} alt="" className="h-16 w-16 rounded-xl object-cover border border-gray-200" />
      ) : (
        <div className="h-16 w-16 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] text-ink-700 text-center px-1">No image</div>
      )}
      <div className="flex-1 space-y-1">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL or upload below"
          className={inputCls}
        />
        <label className={`inline-block rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 cursor-pointer hover:bg-brand-100 transition-colors ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
          {busy ? 'Uploading...' : 'Upload Image'}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" disabled={busy} />
        </label>
      </div>
    </div>
  )
}

export default function ContentEditor() {
  const { getContent, saveContent, resetContent, uploadContentImage } = useAuth()
  const [section, setSection] = useState('news') // news | programs | health
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    setLoading(true)
    setMsg('')
    getContent(section)
      .then((data) => setItems(data && Array.isArray(data) ? data : JSON.parse(JSON.stringify(defaults[section]))))
      .catch(() => setItems(JSON.parse(JSON.stringify(defaults[section]))))
      .finally(() => setLoading(false))
  }, [section, getContent])

  const setItem = (i, patch) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))

  const addItem = () => setItems((prev) => [...prev, JSON.parse(JSON.stringify(defaults[section][0]))])
  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i))

  const handleSave = async () => {
    setSaving(true)
    setMsg('')
    try {
      await saveContent(section, items)
      setMsg('Saved! The website now uses this content.')
    } catch (err) {
      setMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm('Reset this section to the default website content?')) return
    await resetContent(section)
    setItems(JSON.parse(JSON.stringify(defaults[section])))
    setMsg('Reset to defaults.')
  }

  const upload = (file) => uploadContentImage(file)

  if (loading) return <p className="p-10 text-center text-ink-700">Loading editor...</p>

  return (
    <div className="bg-white rounded-2xl shadow p-6 space-y-5">
      <div>
        <h2 className="font-extrabold text-ink-900">Site Content Editor</h2>
        <p className="text-sm text-ink-700">Fill in the forms below — changes appear on the website after saving.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[['news', 'News Articles'], ['programs', 'Programs'], ['health', 'Health Guide']].map(([k, label]) => (
          <button key={k} onClick={() => setSection(k)}
            className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${
              section === k ? 'bg-brand-500 text-white' : 'bg-gray-100 text-ink-800 hover:bg-brand-50'
            }`}>
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {items.map((item, i) => (
          <div key={i} className="rounded-2xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-ink-900">
                {section === 'news' ? `Article ${i + 1}` : section === 'programs' ? `Program ${i + 1}` : `Level ${item.level ?? i + 1}`}
              </p>
              <button onClick={() => removeItem(i)}
                className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                Remove
              </button>
            </div>

            {(section === 'news' || section === 'programs') && (
              <ImagePicker value={item.img || ''} onChange={(v) => setItem(i, { img: v })} onUpload={upload} />
            )}

            {section === 'news' && (
              <>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Title</label>
                    <input value={item.title || ''} onChange={(e) => setItem(i, { title: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Category</label>
                    <input value={item.category || ''} onChange={(e) => setItem(i, { category: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Date</label>
                    <input value={item.date || ''} onChange={(e) => setItem(i, { date: e.target.value })} placeholder="Nov 28, 2026" className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Excerpt / Summary</label>
                  <textarea rows={2} value={item.excerpt || ''} onChange={(e) => setItem(i, { excerpt: e.target.value })} className={inputCls} />
                </div>
              </>
            )}

            {section === 'programs' && (
              <>
                <div>
                  <label className={labelCls}>Program Title</label>
                  <input value={item.title || ''} onChange={(e) => setItem(i, { title: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Description</label>
                  <textarea rows={3} value={item.desc || ''} onChange={(e) => setItem(i, { desc: e.target.value })} className={inputCls} />
                </div>
              </>
            )}

            {section === 'health' && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Title</label>
                    <input value={item.title || ''} onChange={(e) => setItem(i, { title: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Icon (emoji)</label>
                    <input value={item.icon || ''} onChange={(e) => setItem(i, { icon: e.target.value })} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Steps (one per line)</label>
                  <textarea
                    rows={6}
                    value={Array.isArray(item.steps) ? item.steps.join('\n') : ''}
                    onChange={(e) => setItem(i, { steps: e.target.value.split('\n').filter(Boolean) })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tips / Notes</label>
                  <textarea rows={2} value={item.tips || ''} onChange={(e) => setItem(i, { tips: e.target.value })} className={inputCls} />
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <button onClick={addItem}
          className="rounded-xl border-2 border-brand-500 px-6 py-2.5 font-bold text-brand-600 hover:bg-brand-50 transition-colors">
          + Add {section === 'news' ? 'Article' : section === 'programs' ? 'Program' : 'Level'}
        </button>
        <button onClick={handleSave} disabled={saving}
          className="rounded-xl bg-brand-500 px-6 py-2.5 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Content'}
        </button>
        <button onClick={handleReset}
          className="rounded-xl border-2 border-red-200 px-6 py-2.5 font-bold text-red-600 hover:bg-red-50 transition-colors">
          Reset to Default
        </button>
      </div>

      {msg && (
        <p className={`text-sm font-semibold ${msg.startsWith('Saved') || msg.startsWith('Reset') ? 'text-green-600' : 'text-red-600'}`}>
          {msg}
        </p>
      )}
    </div>
  )
}
