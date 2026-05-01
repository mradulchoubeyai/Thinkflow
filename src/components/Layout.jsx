import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'
import { Menu, X, LogOut, Home, Users, Mail, MessageCircle, GraduationCap, Settings, BarChart3 } from 'lucide-react'
import { useState } from 'react'
import FloatingChat from '../pages/FloatingChat'

export default function Layout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { path: '/funnels', icon: Home, label: 'Funnels' },
    { path: '/leads', icon: Users, label: 'Leads' },
    { path: '/email-campaigns', icon: Mail, label: 'Email' },
    { path: '/whatsapp-templates', icon: MessageCircle, label: 'WhatsApp' },
    { path: '/instagram', icon: () => <span className="text-base">📸</span>, label: 'Instagram' },
    { path: '/courses', icon: GraduationCap, label: 'Courses' },
    { path: '/dashboard', icon: BarChart3, label: 'Analytics' },
    { path: '/team', icon: Users, label: 'Team' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side: Hamburger + Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
                aria-label="Menu"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <Link to="/funnels" className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Thinkora
              </Link>
            </div>

            {/* Right side: User info + Logout */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 hidden md:block truncate max-w-[150px]">
                {user?.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut} className="border-gray-300 text-gray-700 hover:bg-gray-100">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white shadow-lg">
            <div className="px-2 py-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md"
                >
                  {typeof item.icon === 'function' ? (
                    item.icon()
                  ) : (
                    <item.icon className="w-5 h-5" />
                  )}
                  {item.label}
                </Link>
              ))}
              <div className="px-3 py-2 text-sm text-gray-500 border-t border-gray-200 mt-2">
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