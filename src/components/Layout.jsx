// src/components/Layout.jsx
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'
import { 
  Home, 
  Mail, 
  MessageCircle, 
  GraduationCap, 
  Users, 
  Settings,
  LogOut,
  Menu,
  X,
  BarChart3,
  LayoutDashboard,
  Phone,
  ChevronRight
} from 'lucide-react'
import { useState, useEffect } from 'react'
import FloatingChat from '../pages/FloatingChat'
import EmailVerificationBanner from './EmailVerificationBanner'

export default function Layout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/funnels', icon: Home, label: 'Funnels' },
    { path: '/leads', icon: Users, label: 'Leads' },
    { path: '/email-campaigns', icon: Mail, label: 'Email' },
    { path: '/whatsapp-templates', icon: MessageCircle, label: 'WhatsApp' },
    { path: '/courses', icon: GraduationCap, label: 'Courses' },
    { path: '/team', icon: Users, label: 'Team' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <div className="gradient-bg min-h-screen flex flex-col">
      {/* Email Verification Banner */}
      <EmailVerificationBanner />

      {/* Navbar */}
      <nav className="bg-purple-950/50 backdrop-blur-sm border-b border-purple-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left: Logo + Desktop Nav */}
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">T</span>
                </div>
                Thinkora
              </Link>
              
              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-1">
                {navItems.slice(0, 6).map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive(item.path)
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-300 hover:text-white hover:bg-purple-800/50'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right: User + Hamburger */}
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-3">
                {navItems.slice(6).map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive(item.path)
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-300 hover:text-white hover:bg-purple-800/50'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                ))}
                <div className="h-6 w-px bg-purple-700 mx-2" />
                <span className="text-sm text-purple-300 truncate max-w-[120px]" title={user?.email}>
                  {user?.email?.split('@')[0]}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSignOut} 
                  className="border-purple-600 text-purple-300 hover:bg-purple-800"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-md text-purple-300 hover:text-white hover:bg-purple-800 focus:outline-none"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-purple-800/50 bg-purple-950/95 backdrop-blur-sm shadow-lg animate-in slide-in-from-top-2">
            <div className="max-w-7xl mx-auto px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition ${
                    isActive(item.path)
                      ? 'bg-purple-600 text-white'
                      : 'text-purple-300 hover:text-white hover:bg-purple-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
              ))}
              <div className="border-t border-purple-800/50 pt-3 mt-3 space-y-2">
                <div className="px-4 py-2 text-sm text-purple-400 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-800 flex items-center justify-center text-white text-xs font-bold">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="truncate">{user?.email}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium text-red-400 hover:bg-red-900/20 rounded-lg transition"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {children}
      </main>

      {/* Floating Chat */}
      <FloatingChat />
    </div>
  )
}