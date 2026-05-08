import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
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
// New Payment Pages
import Pricing from './pages/Pricing'
import Checkout from './pages/Checkout'
import PaymentSuccess from './pages/PaymentSuccess'
import Billing from './pages/Billing'

console.log('supabaseUrl:', import.meta.env.VITE_SUPABASE_URL)

function ProtectedRoute({ children }) {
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
  
  return <Layout>{children}</Layout>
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
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/funnel/:slug" element={<PublicFunnel />} />
      <Route path="/courses/:courseId/view" element={<CourseView />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route path="/info" element={<Info />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route path="/pricing" element={<Pricing />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
      <Route path="/funnels" element={<ProtectedRoute><Funnels /></ProtectedRoute>} />
      <Route path="/funnels/new" element={<ProtectedRoute><CreateFunnel /></ProtectedRoute>} />
      <Route path="/funnels/:id/edit" element={<ProtectedRoute><FunnelEditor /></ProtectedRoute>} />
      
      {/* Two Visual Editor Options */}
      <Route path="/funnels/:id/simple-edit" element={<ProtectedRoute><SimpleEditor /></ProtectedRoute>} />
      <Route path="/funnels/:id/visual-edit" element={<ProtectedRoute><PageBuilder /></ProtectedRoute>} />
      
      <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
      <Route path="/whatsapp-templates" element={<ProtectedRoute><WhatsAppTemplates /></ProtectedRoute>} />
      <Route path="/email-templates" element={<ProtectedRoute><EmailTemplates /></ProtectedRoute>} />
      <Route path="/email-campaigns" element={<ProtectedRoute><EmailCampaigns /></ProtectedRoute>} />
      <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
      <Route path="/courses/:courseId/lessons" element={<ProtectedRoute><CourseLessons /></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><FloatingChat /></ProtectedRoute>} />
      
      {/* Payment & Billing Routes */}
      <Route path="/checkout/:planId" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App