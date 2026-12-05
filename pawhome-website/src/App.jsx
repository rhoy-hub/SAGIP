import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import AboutPage from './pages/About'
import ProgramsPage from './pages/Programs'
import AdoptList from './pages/AdoptList'
import AdoptPage from './pages/AdoptPage'
import PostPet from './pages/PostPet'
import Health from './pages/Health'
import HelpPage from './pages/Help'
import NewsPage from './pages/News'
import Partnerships from './pages/Partnerships'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'

function Shell() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdmin && <Navbar />}
      <div className="flex-1">
        <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/programs" element={<ProgramsPage />} />
              <Route path="/adopt" element={<AdoptList />} />
              <Route path="/adopt/:id" element={<AdoptPage />} />
              <Route path="/post-pet" element={<PostPet />} />
              <Route path="/health" element={<Health />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/partnerships" element={<Partnerships />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      {!isAdmin && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/SAGIP/">
        <Shell />
      </BrowserRouter>
    </AuthProvider>
  )
}
