import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'

const TOKEN_KEY = 'ph_token'

async function api(path, { method = 'GET', body } = {}) {
  const headers = {}
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (body instanceof FormData) {
    payload = body
  } else {
    headers['Content-Type'] = 'application/json'
    payload = body ? JSON.stringify(body) : undefined
  }
  const res = await fetch('/api' + path, {
    method,
    headers,
    body: payload,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [myApplications, setMyApplications] = useState([])
  const [adminData, setAdminData] = useState({ applications: [], userCount: 0 })
  const [loading, setLoading] = useState(true)

  const loadMine = useCallback(async () => {
    try {
      const { applications } = await api('/applications/mine')
      setMyApplications(applications)
    } catch {
      setMyApplications([])
    }
  }, [])

  const loadAdmin = useCallback(async () => {
    try {
      const data = await api('/admin/overview')
      setAdminData(data)
    } catch {
      setAdminData({ applications: [], userCount: 0 })
    }
  }, [])

  // Restore session on mount
  useEffect(() => {
    ;(async () => {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const { user } = await api('/me')
        setCurrentUser(user)
        if (user.role === 'admin') await loadAdmin()
        else await loadMine()
      } catch {
        localStorage.removeItem(TOKEN_KEY)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const googleSignIn = async ({ name, email }) => {
    const data = await api('/auth/google', {
      method: 'POST',
      body: { name, email },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    await loadMine()
    return data.user
  }

  const googleTokenSignIn = async (credential) => {
    const data = await api('/auth/google-token', {
      method: 'POST',
      body: { credential },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    await loadMine()
    return data.user
  }

  const firebaseSignIn = async () => {
    const cred = await signInWithPopup(auth, googleProvider)
    const idToken = await cred.user.getIdToken()
    const data = await api('/auth/firebase', {
      method: 'POST',
      body: { idToken },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    await loadMine()
    return data.user
  }

  const adminLogin = async (email, password) => {
    try {
      const data = await api('/auth/admin', {
        method: 'POST',
        body: { email, password },
      })
      localStorage.setItem(TOKEN_KEY, data.token)
      setCurrentUser(data.user)
      await loadAdmin()
      return true
    } catch {
      return false
    }
  }

  const adminSignup = async (name, email, password) => {
    const data = await api('/auth/admin-signup', {
      method: 'POST',
      body: { name, email, password },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    await loadAdmin()
    return data.user
  }

  // User registration (email + password)
  const register = async ({ name, email, password, phone }) => {
    const data = await api('/auth/register', {
      method: 'POST',
      body: { name, email, password, phone },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    await loadMine()
    return data.user
  }

  // Update own profile
  const updateProfile = async ({ name, email, phone }) => {
    const { user } = await api('/auth/profile', {
      method: 'PATCH',
      body: { name, email, phone },
    })
    setCurrentUser(user)
    return user
  }

  // Upload profile picture
  const uploadAvatar = async (file) => {
    const fd = new FormData()
    fd.append('avatar', file)
    const { user } = await api('/auth/avatar', { method: 'POST', body: fd })
    setCurrentUser(user)
    return user
  }

  // Password sign-in (user or admin)
  const passwordLogin = async (email, password) => {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setCurrentUser(data.user)
    if (data.user.role === 'admin') await loadAdmin()
    else await loadMine()
    return data.user
  }

  // ---- Password reset (OTP) ----
  const forgotPassword = (email) =>
    api('/auth/forgot-password', { method: 'POST', body: { email } })
  const verifyOtp = (email, otp) =>
    api('/auth/verify-otp', { method: 'POST', body: { email, otp } })
  const resetPassword = (resetToken, password) =>
    api('/auth/reset-password', { method: 'POST', body: { resetToken, password } })

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setCurrentUser(null)
    setMyApplications([])
    setAdminData({ applications: [], userCount: 0 })
  }

  const submitApplication = async (pet, answers) => {
    const { application } = await api('/applications', {
      method: 'POST',
      body: {
        petId: pet.id,
        petName: pet.name,
        petImg: pet.img,
        answers,
      },
    })
    setMyApplications((prev) => [application, ...prev])
    return application
  }

  const getMyApplications = () => myApplications

  const getApplicationForPet = (petId) =>
    myApplications.find((a) => a.petId === petId)

  const reviewApplication = async (id, status) => {
    await api(`/admin/applications/${id}/review`, {
      method: 'POST',
      body: { status },
    })
    setAdminData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    }))
  }

  // ---- Pets ----
  const getPets = async () => (await api('/pets')).pets
  const getPet = async (id) => (await api(`/pets/${id}`)).pet
  const createPet = async (formData) => (await api('/pets', { method: 'POST', body: formData })).pet
  const deletePet = async (id) => api(`/pets/${id}`, { method: 'DELETE' })

  // ---- Vets ----
  const getVets = async (location) =>
    (await api(`/vets${location ? `?location=${encodeURIComponent(location)}` : ''}`)).vets
  const createVet = async (data) => (await api('/vets', { method: 'POST', body: data })).vet
  const updateVet = async (id, data) => (await api(`/vets/${id}`, { method: 'PUT', body: data })).vet
  const deleteVet = async (id) => api(`/vets/${id}`, { method: 'DELETE' })

  const refreshAdmin = loadAdmin
  const refreshMine = loadMine

  // ---- Admin: pets ----
  const getAdminPets = async () => (await api('/admin/pets')).pets
  const setPetStatus = async (id, status) =>
    (await api(`/admin/pets/${id}/status`, { method: 'PATCH', body: { status } })).pet
  const updatePet = async (id, data) =>
    (await api(`/admin/pets/${id}`, { method: 'PUT', body: data })).pet

  // ---- Admin: users ----
  const getAdminUsers = async () => (await api('/admin/users')).users
  const deleteUser = async (id) => api(`/admin/users/${id}`, { method: 'DELETE' })

  // ---- Site content ----
  const getContent = async (key) => (await api(`/content/${key}`)).data
  const saveContent = async (key, data) => api(`/admin/content/${key}`, { method: 'PUT', body: { data } })
  const resetContent = async (key) => api(`/admin/content/${key}`, { method: 'DELETE' })

  // ---- Admin: content image upload ----
  const uploadContentImage = async (file) => {
    const fd = new FormData()
    fd.append('image', file)
    return (await api('/admin/upload-image', { method: 'POST', body: fd })).url
  }

  // ---- Admin: events / calendar ----
  const getEvents = async () => (await api('/admin/events')).events
  const createEvent = async (data) => (await api('/admin/events', { method: 'POST', body: data })).event
  const deleteEvent = async (id) => api(`/admin/events/${id}`, { method: 'DELETE' })

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        myApplications,
        adminData,
        googleSignIn,
        googleTokenSignIn,
        firebaseSignIn,
        adminLogin,
        adminSignup,
        passwordLogin,
        register,
        updateProfile,
        uploadAvatar,
        forgotPassword,
        verifyOtp,
        resetPassword,
        logout,
        submitApplication,
        getMyApplications,
        getApplicationForPet,
        reviewApplication,
        getPets,
        getPet,
        createPet,
        deletePet,
        getVets,
        createVet,
        updateVet,
        deleteVet,
        refreshAdmin,
        refreshMine,
        getAdminPets,
        setPetStatus,
        updatePet,
        getAdminUsers,
        deleteUser,
        getContent,
        saveContent,
        resetContent,
        uploadContentImage,
        getEvents,
        createEvent,
        deleteEvent,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
