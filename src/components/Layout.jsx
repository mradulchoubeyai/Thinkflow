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
  ChevronRight,
  User as UserIcon
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import FloatingChat from '../pages/FloatingChat'
import EmailVerificationBanner from './EmailVerificationBanner'

export default function Layout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target) && !e.target.closest('[aria-label="Menu"]')) {
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on escape key
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-purple-400' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics', color: 'text-blue-400' },
    { path: '/funnels', icon: Home, label: 'Funnels', color: 'text-green-400' },
    { path: '/leads', icon: Users, label: 'Leads', color: 'text-yellow-400' },
    { path: '/email-campaigns', icon: Mail, label: 'Email', color: 'text-pink-400' },
    { path: '/whatsapp-templates', icon: MessageCircle, label: 'WhatsApp', color: 'text-emerald-400' },
    { path: '/courses', icon: GraduationCap, label: 'Courses', color: 'text-cyan-400' },
    { path: '/team', icon: Users, label: 'Team', color: 'text-orange-400' },
    { path: '/settings', icon: Settings, label: 'Settings', color: 'text-gray-400' },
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
            {/* Left: Hamburger + Logo */}
            <div className="flex items-center gap-3">
              {/* Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-purple-300 hover:text-white hover:bg-purple-800/50 focus:outline-none transition"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {/* Logo */}
              <Link to="/dashboard" className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">T</span>
                </div>
                <span className="hidden sm:block">Thinkora</span>
              </Link>
            </div>

            {/* Right: Quick actions */}
            <div className="flex items-center gap-2">
              <span className="hidden md:block text-sm text-purple-400 truncate max-w-[150px]" title={user?.email}>
                {user?.email?.split('@')[0]}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut} 
                className="border-purple-600/50 text-purple-300 hover:bg-purple-800/50 hover:text-white transition"
              >
                <LogOut className="w-4 h-4 mr-1.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
        )}

        {/* Dropdown Menu */}
        {mobileMenuOpen && (
          <div 
            ref={menuRef}
            className="absolute top-16 left-0 w-72 bg-gray-900 border border-purple-800/50 rounded-b-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2 duration-200"
          >
            {/* User Header */}
            <div className="p-4 border-b border-purple-800/30 bg-purple-900/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">
                    {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
                  </p>
                  <p className="text-purple-400 text-xs truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Nav Items */}
            <div className="p-2 max-h-[60vh] overflow-y-auto">
              <p className="text-xs text-gray-500 uppercase tracking-wider px-3 py-2 font-semibold">Main Menu</p>
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition mb-0.5 ${
                    isActive(item.path)
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isActive(item.path) ? 'bg-purple-500' : 'bg-gray-800'
                  }`}>
                    <item.icon className={`w-4 h-4 ${isActive(item.path) ? 'text-white' : item.color}`} />
                  </div>
                  <span className="flex-1">{item.label}</span>
                  {isActive(item.path) && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </Link>
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-purple-800/30 p-2">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 transition"
              >
                <div className="w-8 h-8 rounded-lg bg-red-900/30 flex items-center justify-center">
                  <LogOut className="w-4 h-4" />
                </div>
                Sign Out
              </button>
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