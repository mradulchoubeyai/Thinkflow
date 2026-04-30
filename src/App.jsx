import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Funnels from './pages/Funnels'
import CreateFunnel from './pages/CreateFunnel'
import FunnelEditor from './pages/FunnelEditor'
import PublicFunnel from './pages/PublicFunnel'
import PublicFunnelByDomain from './pages/PublicFunnelByDomain'
import Leads from './pages/Leads'
import WhatsAppTemplates from './pages/WhatsAppTemplates'
import EmailTemplates from './pages/EmailTemplates'
import EmailCampaigns from './pages/EmailCampaigns'
import Instagram from './pages/Instagram'
import Courses from './pages/Courses'
import CourseLessons from './pages/CourseLessons'
import CourseView from './pages/CourseView'
import AcceptInvite from './pages/AcceptInvite'
import Team from './pages/Team'
import Settings from './pages/Settings'
import Chat from './pages/FloatingChat'
import Info from './pages/Info'

console.log('supabaseUrl:', import.meta.env.VITE_SUPABASE_URL)
console.log('supabaseAnonKey:', import.meta.env.VITE_SUPABASE_ANON_KEY)

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function App() {
  // Custom domain detection: if the hostname is not your main app domain,
  // render the public funnel view for that domain.
  const hostname = window.location.hostname
  const isMainDomain = 
    hostname === 'localhost' || 
    hostname === 'thinkora.vercel.app' ||   // Replace with your actual domain
    hostname === 'thinkora.com'             // Replace with your actual domain

  // If it's a custom domain, render the funnel lookup component
  if (!isMainDomain) {
    return <PublicFunnelByDomain />
  }

  // Otherwise, render the main app with all routes
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/funnel/:slug" element={<PublicFunnel />} />
      <Route path="/courses/:courseId/view" element={<CourseView />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route path="/info" element={<Info />} />
      
      {/* Protected Routes (require login) */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/funnels" element={<ProtectedRoute><Funnels /></ProtectedRoute>} />
      <Route path="/funnels/new" element={<ProtectedRoute><CreateFunnel /></ProtectedRoute>} />
      <Route path="/funnels/:id/edit" element={<ProtectedRoute><FunnelEditor /></ProtectedRoute>} />
      <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
      <Route path="/whatsapp-templates" element={<ProtectedRoute><WhatsAppTemplates /></ProtectedRoute>} />
      <Route path="/email-templates" element={<ProtectedRoute><EmailTemplates /></ProtectedRoute>} />
      <Route path="/email-campaigns" element={<ProtectedRoute><EmailCampaigns /></ProtectedRoute>} />
      <Route path="/instagram" element={<ProtectedRoute><Instagram /></ProtectedRoute>} />
      <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
      <Route path="/courses/:courseId/lessons" element={<ProtectedRoute><CourseLessons /></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      
      {/* Catch-all: redirect to home */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
