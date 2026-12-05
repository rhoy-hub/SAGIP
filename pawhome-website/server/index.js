// SAGIP (Safe Adoption and Giving Innocent Pets a Home) – backend
try { process.loadEnvFile() } catch { /* no .env file */ }

import express from 'express'
import { DatabaseSync } from 'node:sqlite'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import nodemailer from 'nodemailer'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const PORT = process.env.PORT || 4000
const PROD = process.env.NODE_ENV === 'production'
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex')
if (PROD && !process.env.JWT_SECRET) console.warn('WARNING: set JWT_SECRET in production.')

const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'pawhome.db')
const db = new DatabaseSync(DB_FILE)
db.exec('pragma journal_mode = WAL')

db.exec(`
  create table if not exists users(
    id integer primary key autoincrement,
    name text not null,
    email text unique not null,
    password text,
    role text not null default 'user',
    created_at integer not null
  );
  create table if not exists applications(
    id integer primary key autoincrement,
    user_id integer not null,
    pet_id text not null,
    pet_name text not null,
    pet_img text not null,
    status text not null default 'pending',
    answers text not null,
    created_at integer not null,
    reviewed_at integer
  );
  create table if not exists pets(
    id integer primary key autoincrement,
    name text not null,
    type text not null,
    breed text,
    age text,
    img text not null,
    tag text,
    description text,
    health_level integer not null default 1,
    health_notes text,
    location text,
    posted_by integer,
    poster_name text,
    status text not null default 'available',
    created_at integer not null
  );
  create table if not exists vets(
    id integer primary key autoincrement,
    name text not null,
    clinic text not null,
    location text not null,
    phone text,
    services text,
    created_at integer not null
  );
  create table if not exists password_resets(
    email text primary key,
    otp text not null,
    expires_at integer not null,
    created_at integer not null
  );
  create table if not exists content(
    key text primary key,
    data text not null,
    updated_at integer not null
  );
  create table if not exists events(
    id integer primary key autoincrement,
    title text not null,
    date text not null,
    time text,
    description text,
    created_at integer not null
  );
`)

// Add phone column to users if missing
try {
  db.exec('alter table users add column phone text')
} catch { /* column already exists */ }

// Add avatar column to users if missing
try {
  db.exec('alter table users add column avatar text')
} catch { /* column already exists */ }

// Add gender column to pets if missing
try {
  db.exec('alter table pets add column gender text')
} catch { /* column already exists */ }

// Seed admin on first run
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@pawhome.org').toLowerCase()
const adminPass = process.env.ADMIN_PASSWORD || 'pawhome2026'
if (!db.prepare("select 1 from users where role='admin'").get()) {
  db.prepare('insert into users(name,email,password,role,created_at) values(?,?,?,?,?)')
    .run('SAGIP Admin', adminEmail, bcrypt.hashSync(adminPass, 10), 'admin', Date.now())
  console.log(`Admin seeded: ${adminEmail}`)
}

// Seed pets on first run
if (!db.prepare('select 1 from pets limit 1').get()) {
  const ins = db.prepare(`insert into pets(name,type,breed,age,img,tag,description,health_level,health_notes,location,poster_name,status,created_at)
    values(?,?,?,?,?,?,?,?,?,?,?,?,?)`)
  const seedPets = [
    ['Biscuit', 'Dog', 'Mixed Breed', '2 years', '/images/adopt-dog1.jpg', 'Good with kids', 'Friendly and gentle, loves belly rubs and long walks.', 1, 'Healthy, up to date on vaccines.', 'Norzagaray, Bulacan', 'SAGIP Shelter', 'available'],
    ['Milo', 'Dog', 'Labrador Mix', '1 year', '/images/adopt-dog2.jpg', 'Very playful', 'High energy pup who needs an active family.', 2, 'Minor skin irritation, needs vet check.', 'Calumpit, Bulacan', 'SAGIP Shelter', 'available'],
    ['Luna', 'Cat', 'Domestic Shorthair', '8 months', '/images/adopt-cat1.jpg', 'Calm & cuddly', 'Quiet lap cat, perfect for apartments.', 1, 'Healthy kitten.', 'Marilao, Bulacan', 'SAGIP Shelter', 'available'],
    ['Oliver', 'Cat', 'Tabby', '3 years', 'images/adopt-cat2.jpg', 'Litter trained', 'Independent but affectionate.', 3, 'Upper respiratory infection, needs urgent vet care.', 'Meycauayan, Bulacan', 'SAGIP Shelter', 'available'],
  ]
  for (const p of seedPets) ins.run(...p, Date.now())
  console.log('Seeded pets')
}

// Seed vets on first run
if (!db.prepare('select 1 from vets limit 1').get()) {
  const ins = db.prepare('insert into vets(name,clinic,location,phone,services,created_at) values(?,?,?,?,?,?)')
  const seedVets = [
    ['Dr. Maria Santos', 'Norzagaray Animal Clinic', 'Norzagaray, Bulacan', '0917-111-2222', 'General checkup, Vaccinations, Surgery'],
    ['Dr. Jose Reyes', 'Bulacan Pet Care Center', 'Calumpit, Bulacan', '0917-333-4444', 'Vaccinations, Dental, Diagnostics'],
    ['Dr. Ana Cruz', 'Marilao Veterinary Hospital', 'Marilao, Bulacan', '0917-555-6666', 'Emergency care, Surgery, ICU'],
    ['Dr. Mark Lim', 'Meycauayan Animal Wellness', 'Meycauayan, Bulacan', '0917-777-8888', 'General checkup, Vaccinations, Grooming'],
    ['Dr. Carla Gomez', 'Baliwag Pet Hospital', 'Baliwag, Bulacan', '0917-999-0000', 'General checkup, Vaccinations, Spay/Neuter'],
    ['Dr. Ramon Diaz', 'Guiguinto Vet Clinic', 'Guiguinto, Bulacan', '0918-222-3333', 'Vaccinations, Diagnostics, Minor surgery'],
  ]
  for (const v of seedVets) ins.run(...v, Date.now())
  console.log('Seeded vets')
}

const app = express()
app.use(express.json({ limit: '100kb' }))

// ---- Uploads ----
const uploadDir = path.join(__dirname, 'uploads')
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg'
      cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Images only.')),
})
app.use('/uploads', express.static(uploadDir))

// ---- Auth middleware ----
const auth = (req, res, next) => {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Please log in first.' })
  try {
    const { id } = jwt.verify(token, SECRET)
    req.user = db.prepare('select id,name,email,role,created_at,avatar from users where id=?').get(id)
    if (!req.user) return res.status(401).json({ error: 'Session expired.' })
    next()
  } catch {
    res.status(401).json({ error: 'Invalid session.' })
  }
}
const adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admin only.' })

const sign = (user) =>
  jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '7d' })
const pubUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone || '', avatar: u.avatar ? `/uploads/${u.avatar}` : '' })
const pubApp = (a) => ({
  id: a.id,
  userId: a.user_id,
  userName: a.user_name || '',
  userEmail: a.user_email || '',
  petId: a.pet_id,
  petName: a.pet_name,
  petImg: a.pet_img,
  status: a.status,
  answers: JSON.parse(a.answers || '{}'),
  createdAt: new Date(a.created_at).toISOString(),
  reviewedAt: a.reviewed_at ? new Date(a.reviewed_at).toISOString() : null,
})
const s = (v) => String(v ?? '').trim().slice(0, 2000)

const pubPet = (p) => ({
  id: String(p.id),
  name: p.name,
  type: p.type,
  breed: p.breed || '',
  age: p.age || '',
  gender: p.gender || '',
  img: p.img,
  tag: p.tag || '',
  description: p.description || '',
  healthLevel: p.health_level,
  healthNotes: p.health_notes || '',
  location: p.location || '',
  posterName: p.poster_name || '',
  status: p.status,
  createdAt: new Date(p.created_at).toISOString(),
})
const pubVet = (v) => ({
  id: v.id,
  name: v.name,
  clinic: v.clinic,
  location: v.location,
  phone: v.phone || '',
  services: v.services || '',
})

// ---- Auth routes ----
// "Google" sign-in: name + Gmail -> find or create user (demo OAuth)
app.post('/api/auth/google', (req, res) => {
  const name = s(req.body.name)
  const email = s(req.body.email).toLowerCase()
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Name and a valid email are required.' })

  let user = db.prepare('select * from users where email=?').get(email)
  if (!user) {
    const r = db.prepare('insert into users(name,email,role,created_at) values(?,?,?,?)')
      .run(name, email, 'user', Date.now())
    user = db.prepare('select * from users where id=?').get(r.lastInsertRowid)
  }
  res.json({ token: sign(user), user: pubUser(user) })
})

// Real Google sign-in: verify the ID token issued by Google Identity Services
app.post('/api/auth/google-token', async (req, res) => {
  const credential = s(req.body.credential)
  const clientId = process.env.GOOGLE_CLIENT_ID || ''
  if (!clientId) return res.status(503).json({ error: 'Google sign-in is not configured on the server.' })
  if (!credential) return res.status(400).json({ error: 'Missing Google credential.' })

  try {
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`)
    const info = await r.json()
    if (!r.ok || info.aud !== clientId) return res.status(401).json({ error: 'Invalid Google token.' })

    const email = s(info.email).toLowerCase()
    const name = s(info.name) || email.split('@')[0]
    if (!email) return res.status(401).json({ error: 'Google account has no email.' })

    let user = db.prepare('select * from users where email=?').get(email)
    if (!user) {
      const ins = db.prepare('insert into users(name,email,role,created_at) values(?,?,?,?)')
        .run(name, email, 'user', Date.now())
      user = db.prepare('select * from users where id=?').get(ins.lastInsertRowid)
    }
    res.json({ token: sign(user), user: pubUser(user) })
  } catch {
    res.status(502).json({ error: 'Could not verify Google token.' })
  }
})

// Firebase sign-in: verify the Firebase ID token via Identity Toolkit
app.post('/api/auth/firebase', async (req, res) => {
  const idToken = s(req.body.idToken)
  const apiKey = process.env.FIREBASE_API_KEY || ''
  if (!apiKey) return res.status(503).json({ error: 'Firebase sign-in is not configured on the server.' })
  if (!idToken) return res.status(400).json({ error: 'Missing Firebase token.' })

  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    )
    const data = await r.json()
    const u = data?.users?.[0]
    if (!r.ok || !u?.email) return res.status(401).json({ error: 'Invalid Firebase token.' })

    const email = s(u.email).toLowerCase()
    const name = s(u.displayName) || email.split('@')[0]

    let user = db.prepare('select * from users where email=?').get(email)
    if (!user) {
      const ins = db.prepare('insert into users(name,email,role,created_at) values(?,?,?,?)')
        .run(name, email, 'user', Date.now())
      user = db.prepare('select * from users where id=?').get(ins.lastInsertRowid)
    }
    res.json({ token: sign(user), user: pubUser(user) })
  } catch {
    res.status(502).json({ error: 'Could not verify Firebase token.' })
  }
})

app.post('/api/auth/admin', (req, res) => {
  const email = s(req.body.email).toLowerCase()
  const user = db.prepare("select * from users where email=? and role='admin'").get(email)
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.password))
    return res.status(401).json({ error: 'Invalid admin credentials.' })
  res.json({ token: sign(user), user: pubUser(user) })
})

// Admin signup (for testing / initial setup)
app.post('/api/auth/admin-signup', (req, res) => {
  const name = s(req.body.name)
  const email = s(req.body.email).toLowerCase()
  const password = String(req.body.password || '')
  if (!name || !email) return res.status(400).json({ error: 'Name and username/email are required.' })
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  if (db.prepare('select 1 from users where email=?').get(email))
    return res.status(409).json({ error: 'That username/email is already taken.' })

  const r = db.prepare('insert into users(name,email,password,role,created_at) values(?,?,?,?,?)')
    .run(name, email, bcrypt.hashSync(password, 10), 'admin', Date.now())
  const user = db.prepare('select * from users where id=?').get(r.lastInsertRowid)
  res.status(201).json({ token: sign(user), user: pubUser(user) })
})

// ---- Password reset (OTP via email) ----
const mailer =
  process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
    : null

const sendOtpEmail = async (email, otp) => {
  if (!mailer) {
    console.log(`\n[DEV] Password reset OTP for ${email}: ${otp}\n`)
    return false
  }
  await mailer.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'SAGIP - Your password reset code',
    text: `Your SAGIP password reset code is: ${otp}\n\nIt expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `<div style="font-family:sans-serif;max-width:400px;margin:auto"><h2>SAGIP</h2><p>Your password reset code is:</p><p style="font-size:32px;font-weight:bold;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes.</p><p style="color:#888;font-size:12px">If you did not request this, ignore this email.</p></div>`,
  })
  return true
}

// Password sign-in for any account (user or admin)
app.post('/api/auth/login', (req, res) => {
  const email = s(req.body.email).toLowerCase()
  const user = db.prepare('select * from users where email=?').get(email)
  if (!user || !user.password || !bcrypt.compareSync(String(req.body.password || ''), user.password))
    return res.status(401).json({ error: 'Invalid email or password.' })
  res.json({ token: sign(user), user: pubUser(user) })
})

// Step 1: request OTP
app.post('/api/auth/forgot-password', async (req, res) => {
  const email = s(req.body.email).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Enter a valid email address.' })
  const user = db.prepare('select * from users where email=?').get(email)
  if (!user) return res.status(404).json({ error: 'No account found with that email.' })

  const otp = String(crypto.randomInt(100000, 1000000))
  const now = Date.now()
  db.prepare(
    'insert into password_resets(email,otp,expires_at,created_at) values(?,?,?,?) ' +
    'on conflict(email) do update set otp=excluded.otp, expires_at=excluded.expires_at, created_at=excluded.created_at'
  ).run(email, otp, now + 10 * 60 * 1000, now)

  const emailed = await sendOtpEmail(email, otp).catch((e) => {
    console.error('OTP email failed:', e.message)
    return false
  })
  res.json({ sent: true, emailed, ...(emailed ? {} : { devOtp: PROD ? undefined : otp }) })
})

// Step 2: verify OTP -> short-lived reset token
app.post('/api/auth/verify-otp', (req, res) => {
  const email = s(req.body.email).toLowerCase()
  const otp = s(req.body.otp)
  const row = db.prepare('select * from password_resets where email=?').get(email)
  if (!row || row.otp !== otp) return res.status(400).json({ error: 'Invalid code. Please try again.' })
  if (row.expires_at < Date.now()) {
    db.prepare('delete from password_resets where email=?').run(email)
    return res.status(400).json({ error: 'Code expired. Request a new one.' })
  }
  db.prepare('delete from password_resets where email=?').run(email)
  const resetToken = jwt.sign({ email, purpose: 'reset' }, SECRET, { expiresIn: '10m' })
  res.json({ resetToken })
})

// Step 3: set new password
app.post('/api/auth/reset-password', (req, res) => {
  const password = String(req.body.password || '')
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  let payload
  try {
    payload = jwt.verify(String(req.body.resetToken || ''), SECRET)
  } catch {
    return res.status(400).json({ error: 'Reset session expired. Start over.' })
  }
  if (payload.purpose !== 'reset') return res.status(400).json({ error: 'Invalid reset token.' })
  const r = db.prepare('update users set password=? where email=?')
    .run(bcrypt.hashSync(password, 10), payload.email)
  if (!r.changes) return res.status(404).json({ error: 'Account not found.' })
  res.json({ ok: true })
})

// User registration (email + password)
app.post('/api/auth/register', (req, res) => {
  const name = s(req.body.name)
  const email = s(req.body.email).toLowerCase()
  const password = String(req.body.password || '')
  const phone = s(req.body.phone)
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Name and a valid email are required.' })
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  if (db.prepare('select 1 from users where email=?').get(email))
    return res.status(409).json({ error: 'An account with that email already exists.' })
  const r = db.prepare('insert into users(name,email,password,phone,role,created_at) values(?,?,?,?,?,?)')
    .run(name, email, bcrypt.hashSync(password, 10), phone, 'user', Date.now())
  const user = db.prepare('select * from users where id=?').get(r.lastInsertRowid)
  res.status(201).json({ token: sign(user), user: pubUser(user) })
})

// Update own profile (name, email, phone)
app.patch('/api/auth/profile', auth, (req, res) => {
  const name = s(req.body.name)
  const email = s(req.body.email).toLowerCase()
  const phone = s(req.body.phone)
  if (!name) return res.status(400).json({ error: 'Name is required.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Enter a valid email address.' })
  const dup = db.prepare('select 1 from users where email=? and id!=?').get(email, req.user.id)
  if (dup) return res.status(409).json({ error: 'That email is already used by another account.' })
  db.prepare('update users set name=?, email=?, phone=? where id=?')
    .run(name, email, phone, req.user.id)
  const user = db.prepare('select * from users where id=?').get(req.user.id)
  res.json({ user: pubUser(user) })
})

// Upload profile picture
app.post('/api/auth/avatar', auth, upload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose an image.' })
  db.prepare('update users set avatar=? where id=?').run(req.file.filename, req.user.id)
  const user = db.prepare('select * from users where id=?').get(req.user.id)
  res.json({ user: pubUser(user) })
})

app.get('/api/me', auth, (req, res) => res.json({ user: pubUser(req.user) }))

// ---- Applications (user) ----
app.get('/api/applications/mine', auth, (req, res) => {
  const rows = db.prepare('select * from applications where user_id=? order by created_at desc').all(req.user.id)
  res.json({ applications: rows.map(pubApp) })
})

app.post('/api/applications', auth, (req, res) => {
  const { petId, petName, petImg, answers } = req.body
  if (!s(petId) || !s(petName) || !answers || typeof answers !== 'object')
    return res.status(400).json({ error: 'Missing application details.' })

  const dup = db.prepare(
    "select 1 from applications where user_id=? and pet_id=? and status='pending'"
  ).get(req.user.id, s(petId))
  if (dup) return res.status(409).json({ error: 'You already have a pending application for this pet.' })

  const r = db.prepare(
    'insert into applications(user_id,pet_id,pet_name,pet_img,status,answers,created_at) values(?,?,?,?,?,?,?)'
  ).run(req.user.id, s(petId), s(petName), s(petImg), 'pending', JSON.stringify(answers), Date.now())

  const row = db.prepare('select * from applications where id=?').get(r.lastInsertRowid)
  res.status(201).json({ application: pubApp(row) })
})

// ---- Pets (public + user posts) ----
app.get('/api/pets', (req, res) => {
  const rows = db.prepare("select * from pets where status='available' order by created_at desc").all()
  res.json({ pets: rows.map(pubPet) })
})

app.get('/api/pets/:id', (req, res) => {
  const row = db.prepare('select * from pets where id=?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Pet not found.' })
  res.json({ pet: pubPet(row) })
})

app.post('/api/pets', auth, upload.single('image'), (req, res) => {
  const { name, type, breed, age, gender, tag, description, healthLevel, healthNotes, location } = req.body
  const lvl = Number(healthLevel)
  if (!s(name) || !s(type)) return res.status(400).json({ error: 'Name and type are required.' })
  if (![1, 2, 3].includes(lvl)) return res.status(400).json({ error: 'Invalid health level.' })
  if (!req.file) return res.status(400).json({ error: 'A photo is required.' })

  const img = `/uploads/${req.file.filename}`
  const r = db.prepare(`insert into pets(name,type,breed,age,gender,img,tag,description,health_level,health_notes,location,posted_by,poster_name,status,created_at)
    values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(s(name), s(type), s(breed), s(age), s(gender), img, s(tag), s(description), lvl, s(healthNotes), s(location),
      req.user.id, req.user.name, 'pending', Date.now())
  const row = db.prepare('select * from pets where id=?').get(r.lastInsertRowid)
  res.status(201).json({ pet: pubPet(row) })
})

app.delete('/api/pets/:id', auth, (req, res) => {
  const row = db.prepare('select * from pets where id=?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Pet not found.' })
  if (row.posted_by !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ error: 'Not allowed.' })
  db.prepare('delete from pets where id=?').run(row.id)
  res.json({ ok: true })
})

// ---- Vets ----
app.get('/api/vets', (req, res) => {
  const loc = s(req.query.location).toLowerCase()
  const rows = loc
    ? (/(norzagaray|bulacan)/.test(loc)
        ? db.prepare("select * from vets where lower(location) like '%bulacan%' or lower(location) like '%norzagaray%' order by name").all()
        : db.prepare('select * from vets where lower(location) like ? order by name').all(`%${loc}%`))
    : db.prepare('select * from vets order by location, name').all()
  res.json({ vets: rows.map(pubVet) })
})

app.post('/api/vets', auth, adminOnly, (req, res) => {
  const { name, clinic, location, phone, services } = req.body
  if (!s(name) || !s(clinic) || !s(location))
    return res.status(400).json({ error: 'Name, clinic and location are required.' })
  const r = db.prepare('insert into vets(name,clinic,location,phone,services,created_at) values(?,?,?,?,?,?)')
    .run(s(name), s(clinic), s(location), s(phone), s(services), Date.now())
  res.status(201).json({ vet: pubVet(db.prepare('select * from vets where id=?').get(r.lastInsertRowid)) })
})

app.put('/api/vets/:id', auth, adminOnly, (req, res) => {
  const row = db.prepare('select * from vets where id=?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Vet not found.' })
  const { name, clinic, location, phone, services } = req.body
  db.prepare('update vets set name=?,clinic=?,location=?,phone=?,services=? where id=?')
    .run(s(name) || row.name, s(clinic) || row.clinic, s(location) || row.location, s(phone), s(services), row.id)
  res.json({ vet: pubVet(db.prepare('select * from vets where id=?').get(row.id)) })
})

app.delete('/api/vets/:id', auth, adminOnly, (req, res) => {
  db.prepare('delete from vets where id=?').run(Number(req.params.id))
  res.json({ ok: true })
})

// ---- Admin: pets management ----
app.get('/api/admin/pets', auth, adminOnly, (req, res) => {
  const rows = db.prepare('select * from pets order by created_at desc').all()
  res.json({ pets: rows.map(pubPet) })
})

app.patch('/api/admin/pets/:id/status', auth, adminOnly, (req, res) => {
  const status = s(req.body.status)
  if (!['available', 'rejected', 'pending'].includes(status))
    return res.status(400).json({ error: 'Invalid status.' })
  const row = db.prepare('select * from pets where id=?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Pet not found.' })
  db.prepare('update pets set status=? where id=?').run(status, row.id)
  res.json({ pet: pubPet(db.prepare('select * from pets where id=?').get(row.id)) })
})

app.put('/api/admin/pets/:id', auth, adminOnly, (req, res) => {
  const row = db.prepare('select * from pets where id=?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Pet not found.' })
  const { name, type, breed, age, gender, tag, description, healthLevel, healthNotes, location } = req.body
  const lvl = Number(healthLevel)
  if (!s(name) || !s(type)) return res.status(400).json({ error: 'Name and type are required.' })
  if (![1, 2, 3].includes(lvl)) return res.status(400).json({ error: 'Invalid health level.' })
  db.prepare('update pets set name=?,type=?,breed=?,age=?,gender=?,tag=?,description=?,health_level=?,health_notes=?,location=? where id=?')
    .run(s(name), s(type), s(breed), s(age), s(gender), s(tag), s(description), lvl, s(healthNotes), s(location), row.id)
  res.json({ pet: pubPet(db.prepare('select * from pets where id=?').get(row.id)) })
})

// ---- Admin: users management ----
app.get('/api/admin/users', auth, adminOnly, (req, res) => {
  const rows = db.prepare('select id,name,email,phone,role,avatar,created_at from users order by created_at desc').all()
  res.json({
    users: rows.map((u) => ({
      id: u.id, name: u.name, email: u.email, phone: u.phone || '',
      role: u.role, avatar: u.avatar ? `/uploads/${u.avatar}` : '',
      createdAt: new Date(u.created_at).toISOString(),
    })),
  })
})

app.delete('/api/admin/users/:id', auth, adminOnly, (req, res) => {
  const id = Number(req.params.id)
  if (id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account.' })
  const row = db.prepare('select * from users where id=?').get(id)
  if (!row) return res.status(404).json({ error: 'User not found.' })
  if (row.role === 'admin') return res.status(400).json({ error: 'Admin accounts cannot be deleted here.' })
  db.prepare('delete from applications where user_id=?').run(id)
  db.prepare('delete from users where id=?').run(id)
  res.json({ ok: true })
})

// ---- Site content (news, programs, health) ----
const CONTENT_KEYS = ['news', 'programs', 'health']

app.get('/api/content/:key', (req, res) => {
  const key = s(req.params.key)
  if (!CONTENT_KEYS.includes(key)) return res.status(404).json({ error: 'Unknown content key.' })
  const row = db.prepare('select data from content where key=?').get(key)
  res.json({ key, data: row ? JSON.parse(row.data) : null })
})

app.put('/api/admin/content/:key', auth, adminOnly, (req, res) => {
  const key = s(req.params.key)
  if (!CONTENT_KEYS.includes(key)) return res.status(404).json({ error: 'Unknown content key.' })
  const data = req.body.data
  if (data === undefined || data === null) return res.status(400).json({ error: 'Missing data.' })
  db.prepare('insert into content(key,data,updated_at) values(?,?,?) ' +
    'on conflict(key) do update set data=excluded.data, updated_at=excluded.updated_at')
    .run(key, JSON.stringify(data), Date.now())
  res.json({ ok: true })
})

app.delete('/api/admin/content/:key', auth, adminOnly, (req, res) => {
  const key = s(req.params.key)
  if (!CONTENT_KEYS.includes(key)) return res.status(404).json({ error: 'Unknown content key.' })
  db.prepare('delete from content where key=?').run(key)
  res.json({ ok: true })
})

// ---- Admin: image upload for content ----
app.post('/api/admin/upload-image', auth, adminOnly, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose an image.' })
  res.json({ url: `/uploads/${req.file.filename}` })
})

// ---- Events (admin calendar) ----
app.get('/api/admin/events', auth, adminOnly, (req, res) => {
  const rows = db.prepare('select * from events order by date, time').all()
  res.json({
    events: rows.map((e) => ({
      id: e.id, title: e.title, date: e.date, time: e.time || '',
      description: e.description || '',
    })),
  })
})

app.post('/api/admin/events', auth, adminOnly, (req, res) => {
  const { title, date, time, description } = req.body
  if (!s(title) || !s(date)) return res.status(400).json({ error: 'Title and date are required.' })
  const r = db.prepare('insert into events(title,date,time,description,created_at) values(?,?,?,?,?)')
    .run(s(title), s(date), s(time), s(description), Date.now())
  res.status(201).json({
    event: { id: r.lastInsertRowid, title: s(title), date: s(date), time: s(time), description: s(description) },
  })
})

app.delete('/api/admin/events/:id', auth, adminOnly, (req, res) => {
  db.prepare('delete from events where id=?').run(Number(req.params.id))
  res.json({ ok: true })
})

// ---- Admin routes ----
app.get('/api/admin/overview', auth, adminOnly, (req, res) => {
  const applications = db.prepare(`
    select a.*, u.name as user_name, u.email as user_email
    from applications a join users u on u.id = a.user_id
    order by a.created_at desc
  `).all()
  const userCount = db.prepare("select count(*) as c from users where role='user'").get().c
  res.json({ applications: applications.map(pubApp), userCount })
})

app.post('/api/admin/applications/:id/review', auth, adminOnly, (req, res) => {
  const id = Number(req.params.id)
  const status = s(req.body.status)
  if (!['approved', 'rejected'].includes(status))
    return res.status(400).json({ error: 'Status must be approved or rejected.' })
  const row = db.prepare('select * from applications where id=?').get(id)
  if (!row) return res.status(404).json({ error: 'Application not found.' })
  if (row.status !== 'pending')
    return res.status(400).json({ error: 'Application already reviewed.' })
  db.prepare('update applications set status=?, reviewed_at=? where id=?')
    .run(status, Date.now(), id)
  res.json({ ok: true })
})

// ---- Serve frontend (production) ----
const dist = path.join(__dirname, '..', 'dist')
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }))
app.use(express.static(dist))
app.get(/.*/, (req, res) => res.sendFile(path.join(dist, 'index.html')))

app.use((err, req, res, next) =>
  res.status(400).json({ error: err.type === 'entity.too.large' ? 'Request too large.' : 'Request failed.' })
)

app.listen(PORT, () => console.log(`PawHome API running at http://localhost:${PORT}`))
