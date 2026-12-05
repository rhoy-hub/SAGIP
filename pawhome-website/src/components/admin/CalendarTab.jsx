import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const emptyForm = { title: '', date: '', time: '', description: '' }

export default function CalendarTab() {
  const { getEvents, createEvent, deleteEvent } = useAuth()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth()) // 0-indexed
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      setEvents(await getEvents())
    } catch {
      setEvents([])
    }
  }

  useEffect(() => { load() }, [])

  const eventsByDate = useMemo(() => {
    const map = {}
    for (const e of events) {
      ;(map[e.date] ||= []).push(e)
    }
    return map
  }, [events])

  // Build calendar grid
  const cells = useMemo(() => {
    const first = new Date(year, month, 1)
    const startPad = first.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const arr = []
    for (let i = 0; i < startPad; i++) arr.push(null)
    for (let d = 1; d <= daysInMonth; d++) arr.push(d)
    return arr
  }, [year, month])

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1) }
    else setMonth((m) => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1) }
    else setMonth((m) => m + 1)
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.title.trim() || !form.date) {
      setError('Title and date are required.')
      return
    }
    setBusy(true)
    try {
      await createEvent({ ...form, title: form.title.trim() })
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id) => {
    await deleteEvent(id)
    await load()
  }

  const upcoming = events
    .filter((e) => e.date >= toISO(today))
    .slice(0, 8)

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-ink-900 text-lg">{MONTHS[month]} {year}</h2>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-bold text-ink-800 hover:border-brand-500 hover:text-brand-600 transition-colors">← Prev</button>
            <button onClick={nextMonth} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-bold text-ink-800 hover:border-brand-500 hover:text-brand-600 transition-colors">Next →</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-ink-700 mb-1">
          {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (day === null) return <div key={`e${i}`} className="min-h-[64px]" />
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayEvents = eventsByDate[iso] || []
            const isToday = iso === toISO(today)
            return (
              <div key={day} className={`min-h-[64px] rounded-lg border p-1.5 ${isToday ? 'border-brand-500 bg-brand-50' : 'border-gray-100 bg-gray-50/50'}`}>
                <p className={`text-xs font-bold ${isToday ? 'text-brand-600' : 'text-ink-800'}`}>{day}</p>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <p key={ev.id} className="truncate rounded bg-brand-500 px-1 py-0.5 text-[10px] font-bold text-white" title={ev.title}>
                      {ev.time ? `${ev.time} ` : ''}{ev.title}
                    </p>
                  ))}
                  {dayEvents.length > 2 && (
                    <p className="text-[10px] font-bold text-ink-700">+{dayEvents.length - 2} more</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Add event */}
        <form onSubmit={handleAdd} className="bg-white rounded-2xl shadow p-6 space-y-4">
          <h2 className="font-extrabold text-ink-900">Add Event</h2>
          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-1">Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Adoption Drive" className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-800 mb-1">Time</label>
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-800 mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          <button type="submit" disabled={busy}
            className="rounded-xl bg-brand-500 px-6 py-2.5 font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-60">
            {busy ? 'Adding...' : 'Add Event'}
          </button>
        </form>

        {/* Upcoming events */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="font-extrabold text-ink-900 mb-4">Upcoming Events</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-ink-700">No upcoming events. Add one using the form.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map((ev) => (
                <div key={ev.id} className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                  <div className="flex-1">
                    <p className="font-bold text-ink-900">{ev.title}</p>
                    <p className="text-xs font-semibold text-brand-600">
                      {new Date(ev.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      {ev.time ? ` · ${ev.time}` : ''}
                    </p>
                    {ev.description && <p className="mt-1 text-sm text-ink-700">{ev.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(ev.id)}
                    className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors shrink-0">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
