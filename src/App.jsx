import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LearnLayout from './components/LearnLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import RoleSelect from './pages/RoleSelect'
import Dashboard from './pages/Dashboard'
import LearnDashboard from './pages/LearnDashboard'
import Analytics from './pages/Analytics'
import Funnels from './pages/Funnels'
import CreateFunnel from './pages/CreateFunnel'
import FunnelEditor from './pages/FunnelEditor'
import PublicFunnel from './pages/PublicFunnel'
import PublicFunnelByDomain from './pages/PublicFunnelByDomain'
import Leads from './pages/Leads'
import WhatsAppTemplates from './pages/WhatsAppTemplates'
import EmailTemplates from './pages/EmailTemplates'
import EmailCampaigns from './pages/EmailCampaigns'
import Courses from './pages/Courses'
import CourseLessons from './pages/CourseLessons'
import CourseView from './pages/CourseView'
import AcceptInvite from './pages/AcceptInvite'
import Team from './pages/Team'
import Settings from './pages/Settings'
import FloatingChat from './pages/FloatingChat'
import Info from './pages/Info'
import ForgotPassword from './pages/ForgotPassword'
import UpdatePassword from './pages/UpdatePassword'
import SimpleEditor from './pages/SimpleEditor'
import PageBuilder from './pages/PageBuilder'
import Pricing from './pages/Pricing'
import Checkout from './pages/Checkout'
import PaymentSuccess from './pages/PaymentSuccess'
import Billing from './pages/Billing'

// Redirect based on user role
function RoleBasedRedirect() {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-300">Loading...</p>
        </div>
      </div>
    )
  }
  
  if (user) {
    const role = user.user_metadata?.role
    return <Navigate to={role === 'student' ? '/learn' : '/dashboard'} replace />
  }
  
  return <RoleSelect />
}

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-300">Loading...</p>
        </div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Role-based access control
  if (allowedRole && user.user_metadata?.role !== allowedRole) {
    const role = user.user_metadata?.role
    return <Navigate to={role === 'student' ? '/learn' : '/dashboard'} replace />
  }
  
  // Student routes use LearnLayout, entrepreneurs use Layout
  if (user.user_metadata?.role === 'student') {
    return <LearnLayout>{children}</LearnLayout>
  }
  
  return <Layout>{children}</Layout>
}

// Redirect logged-in users away from public pages
function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-300">Loading...</p>
        </div>
      </div>
    )
  }
  
  if (user) {
    const role = user.user_metadata?.role
    return <Navigate to={role === 'student' ? '/learn' : '/dashboard'} replace />
  }
  
  return children
}

function App() {
  const hostname = window.location.hostname
  const isMainDomain = hostname === 'localhost' || hostname.includes('vercel.app') || hostname === 'thinkora.com'

  if (!isMainDomain) {
    return <PublicFunnelByDomain />
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<RoleBasedRedirect />} />
      <Route path="/welcome" element={<PublicRoute><RoleSelect /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/funnel/:slug" element={<PublicFunnel />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route path="/info" element={<Info />} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route path="/pricing" element={<Pricing />} />
      
      {/* Student Routes */}
      <Route path="/learn" element={<ProtectedRoute allowedRole="student"><LearnDashboard /></ProtectedRoute>} />
      <Route path="/learn/courses" element={<ProtectedRoute allowedRole="student"><CourseView isMarketplace /></ProtectedRoute>} />
      <Route path="/learn/courses/:courseId" element={<ProtectedRoute allowedRole="student"><CourseView /></ProtectedRoute>} />
      
      {/* Entrepreneur Routes */}
      <Route path="/dashboard" element={<ProtectedRoute allowedRole="entrepreneur"><Dashboard /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute allowedRole="entrepreneur"><Analytics /></ProtectedRoute>} />
      <Route path="/funnels" element={<ProtectedRoute allowedRole="entrepreneur"><Funnels /></ProtectedRoute>} />
      <Route path="/funnels/new" element={<ProtectedRoute allowedRole="entrepreneur"><CreateFunnel /></ProtectedRoute>} />
      <Route path="/funnels/:id/edit" element={<ProtectedRoute allowedRole="entrepreneur"><FunnelEditor /></ProtectedRoute>} />
      <Route path="/funnels/:id/simple-edit" element={<ProtectedRoute allowedRole="entrepreneur"><SimpleEditor /></ProtectedRoute>} />
      <Route path="/funnels/:id/visual-edit" element={<ProtectedRoute allowedRole="entrepreneur"><PageBuilder /></ProtectedRoute>} />
      <Route path="/leads" element={<ProtectedRoute allowedRole="entrepreneur"><Leads /></ProtectedRoute>} />
      <Route path="/whatsapp-templates" element={<ProtectedRoute allowedRole="entrepreneur"><WhatsAppTemplates /></ProtectedRoute>} />
      <Route path="/email-templates" element={<ProtectedRoute allowedRole="entrepreneur"><EmailTemplates /></ProtectedRoute>} />
      <Route path="/email-campaigns" element={<ProtectedRoute allowedRole="entrepreneur"><EmailCampaigns /></ProtectedRoute>} />
      <Route path="/courses" element={<ProtectedRoute allowedRole="entrepreneur"><Courses /></ProtectedRoute>} />
      <Route path="/courses/:courseId/lessons" element={<ProtectedRoute allowedRole="entrepreneur"><CourseLessons /></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute allowedRole="entrepreneur"><Team /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute allowedRole="entrepreneur"><Settings /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute allowedRole="entrepreneur"><FloatingChat /></ProtectedRoute>} />
      <Route path="/checkout/:planId" element={<ProtectedRoute allowedRole="entrepreneur"><Checkout /></ProtectedRoute>} />
      <Route path="/payment-success" element={<ProtectedRoute allowedRole="entrepreneur"><PaymentSuccess /></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute allowedRole="entrepreneur"><Billing /></ProtectedRoute>} />
      
      {/* Catch-all */}
      <Route path="*" element={<RoleBasedRedirect />} />
    </Routes>
  )
}

export default App