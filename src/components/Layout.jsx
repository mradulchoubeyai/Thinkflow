import { Link, useNavigate } from 'react-router-dom'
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
  BarChart3
} from 'lucide-react'
import { useState } from 'react'
import FloatingChat from '../pages/FloatingChat'

export default function Layout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/funnels', icon: Home, label: 'Funnels' },
    { path: '/leads', icon: Users, label: 'Leads' },
    { path: '/email-campaigns', icon: Mail, label: 'Email' },
    { path: '/whatsapp-templates', icon: MessageCircle, label: 'WhatsApp' },
    { path: '/courses', icon: GraduationCap, label: 'Courses' },
    { path: '/team', icon: Users, label: 'Team' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <div className="gradient-bg min-h-screen">
      {/* Navbar */}
      <nav className="bg-purple-950/50 backdrop-blur-sm border-b border-purple-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side: Hamburger + Logo */}
            <div className="flex items-center gap-3">
              {/* Hamburger button - left of logo */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md text-purple-300 hover:text-white hover:bg-purple-800 focus:outline-none"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <Link to="/dashboard" className="text-xl font-bold text-white tracking-tight">
                Thinkora
              </Link>
            </div>

            {/* Right side: Only Logout button */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-purple-300 hidden md:block truncate max-w-[150px]">
                {user?.email}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut} 
                className="border-purple-600 text-purple-300 hover:bg-purple-800"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Dropdown Menu - all navigation is here */}
        {mobileMenuOpen && (
          <div className="border-t border-purple-800/50 bg-purple-950/90 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-base font-medium text-purple-300 hover:text-white hover:bg-purple-800 rounded-md transition"
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
              <div className="px-3 py-2 text-sm text-purple-400 border-t border-purple-800/50 mt-2">
                {user?.email}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Floating Chat */}
      <FloatingChat />
    </div>
  )
}