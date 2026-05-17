import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LearnLayout from './components/LearnLayout'

// Eager loaded
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import StudentLogin from './pages/StudentLogin'
import ForgotPassword from './pages/ForgotPassword'
import UpdatePassword from './pages/UpdatePassword'
import PublicFunnel from './pages/PublicFunnel'
import PublicFunnelByDomain from './pages/PublicFunnelByDomain'
import AcceptInvite from './pages/AcceptInvite'
import Info from './pages/Info'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import DemoAccess from './pages/DemoAccess'

// Lazy loaded
const Dashboard = lazy(() => import('./pages/Dashboard'))
const LearnDashboard = lazy(() => import('./pages/LearnDashboard'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Funnels = lazy(() => import('./pages/Funnels'))
const CreateFunnel = lazy(() => import('./pages/CreateFunnel'))
const FunnelEditor = lazy(() => import('./pages/FunnelEditor'))
const SimpleEditor = lazy(() => import('./pages/SimpleEditor'))
const PageBuilder = lazy(() => import('./pages/PageBuilder'))
const Leads = lazy(() => import('./pages/Leads'))
const WhatsAppTemplates = lazy(() => import('./pages/WhatsAppTemplates'))
const EmailTemplates = lazy(() => import('./pages/EmailTemplates'))
const EmailCampaigns = lazy(() => import('./pages/EmailCampaigns'))
const FacebookCampaigns = lazy(() => import('./pages/FacebookCampaigns'))
const Courses = lazy(() => import('./pages/Courses'))
const CourseLessons = lazy(() => import('./pages/CourseLessons'))
const CourseView = lazy(() => import('./pages/CourseView'))
const CourseCheckout = lazy(() => import('./pages/CourseCheckout'))
const Team = lazy(() => import('./pages/Team'))
const Earnings = lazy(() => import('./pages/Earnings'))
const Settings = lazy(() => import('./pages/Settings'))
const StudentSettings = lazy(() => import('./pages/StudentSettings'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Checkout = lazy(() => import('./pages/Checkout'))
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'))
const Billing = lazy(() => import('./pages/Billing'))
const Support = lazy(() => import('./pages/Support'))
const FloatingChat = lazy(() => import('./pages/FloatingChat'))
const AdminPayouts = lazy(() => import('./pages/AdminPayouts'))

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-purple-300">Loading...</p>
      </div>
    </div>
  )
}

function getUserRole(user) {
  return user?.user_metadata?.role || 'entrepreneur'
}

// ✅ Safe admin check — uses metadata flag only, no email string matching
function isAdmin(user) {
  return user?.user_metadata?.is_admin === true
}

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!user) return <Navigate to="/login" replace />

  // Admin can access everything
  if (isAdmin(user)) {
    const role = getUserRole(user)
    return role === 'student' ? <LearnLayout>{children}</LearnLayout> : <Layout>{children}</Layout>
  }

  const role = getUserRole(user)
  if (allowedRole && role !== allowedRole)
    return <Navigate to={role === 'student' ? '/learn' : '/dashboard'} replace />
  if (role === 'student') return <LearnLayout>{children}</LearnLayout>
  return <Layout>{children}</Layout>
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (user) {
    // Admin can still access public pages
    if (isAdmin(user)) return children
    const role = getUserRole(user)
    return <Navigate to={role === 'student' ? '/learn' : '/dashboard'} replace />
  }
  return children
}

function App() {
  const hostname = window.location.hostname
  const isMainDomain =
    hostname === 'localhost' || hostname.includes('vercel.app') || hostname === 'thinkora.com'
  if (!isMainDomain) return <PublicFunnelByDomain />

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/login/student" element={<PublicRoute><StudentLogin /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/funnel/:slug" element={<PublicFunnel />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route path="/info" element={<Info />} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route path="/pricing" element={<Suspense fallback={<LoadingSpinner />}><Pricing /></Suspense>} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/demo-access" element={<DemoAccess />} />

      {/* Student */}
      <Route path="/learn" element={<ProtectedRoute allowedRole="student"><Suspense fallback={<LoadingSpinner />}><LearnDashboard /></Suspense></ProtectedRoute>} />
      <Route path="/learn/courses" element={<ProtectedRoute allowedRole="student"><Suspense fallback={<LoadingSpinner />}><CourseView /></Suspense></ProtectedRoute>} />
      <Route path="/learn/courses/:courseId" element={<ProtectedRoute allowedRole="student"><Suspense fallback={<LoadingSpinner />}><CourseView /></Suspense></ProtectedRoute>} />
      <Route path="/learn/settings" element={<ProtectedRoute allowedRole="student"><Suspense fallback={<LoadingSpinner />}><StudentSettings /></Suspense></ProtectedRoute>} />
      <Route path="/checkout/course/:courseId" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><CourseCheckout /></Suspense></ProtectedRoute>} />

      {/* Entrepreneur */}
      <Route path="/dashboard" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Dashboard /></Suspense></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Analytics /></Suspense></ProtectedRoute>} />
      <Route path="/funnels" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Funnels /></Suspense></ProtectedRoute>} />
      <Route path="/funnels/new" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><CreateFunnel /></Suspense></ProtectedRoute>} />
      <Route path="/funnels/:id/edit" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><FunnelEditor /></Suspense></ProtectedRoute>} />
      <Route path="/funnels/:id/simple-edit" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><SimpleEditor /></Suspense></ProtectedRoute>} />
      <Route path="/funnels/:id/visual-edit" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><PageBuilder /></Suspense></ProtectedRoute>} />
      <Route path="/leads" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Leads /></Suspense></ProtectedRoute>} />
      <Route path="/whatsapp-templates" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><WhatsAppTemplates /></Suspense></ProtectedRoute>} />
      <Route path="/email-templates" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><EmailTemplates /></Suspense></ProtectedRoute>} />
      <Route path="/email-campaigns" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><EmailCampaigns /></Suspense></ProtectedRoute>} />
      <Route path="/facebook-campaigns" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><FacebookCampaigns /></Suspense></ProtectedRoute>} />
      <Route path="/courses" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Courses /></Suspense></ProtectedRoute>} />
      <Route path="/courses/:courseId/lessons" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><CourseLessons /></Suspense></ProtectedRoute>} />
      <Route path="/courses/:courseId/view" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><CourseView /></Suspense></ProtectedRoute>} />
      <Route path="/earnings" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Earnings /></Suspense></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Team /></Suspense></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Settings /></Suspense></ProtectedRoute>} />
      <Route path="/support" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Support /></Suspense></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><FloatingChat /></Suspense></ProtectedRoute>} />
      <Route path="/checkout/:planId" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Checkout /></Suspense></ProtectedRoute>} />
      <Route path="/payment-success" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><PaymentSuccess /></Suspense></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><Billing /></Suspense></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/payouts" element={<ProtectedRoute><Suspense fallback={<LoadingSpinner />}><AdminPayouts /></Suspense></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App