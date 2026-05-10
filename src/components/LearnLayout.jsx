// src/components/LearnLayout.jsx
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'
import { BookOpen, GraduationCap, LogOut, Menu, X, Settings } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function LearnLayout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => setMenuOpen(false), [location.pathname])

  const handleSignOut = async () => { await signOut(); navigate('/login') }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-900 flex flex-col">
      <nav className="bg-emerald-950/50 backdrop-blur-sm border-b border-emerald-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 text-emerald-300 hover:text-white lg:hidden">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/learn" className="text-xl font-bold text-white">Thinkora <span className="text-emerald-400">Learn</span></Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/learn/courses" className="hidden md:block text-emerald-300 hover:text-white text-sm">Browse Courses</Link>
            <span className="text-sm text-emerald-400 hidden md:block">{user?.email?.split('@')[0]}</span>
            <Button variant="outline" size="sm" onClick={handleSignOut} className="border-emerald-600/50 text-emerald-300 hover:bg-emerald-800/50">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {menuOpen && (
          <div className="lg:hidden border-t border-emerald-800/50 bg-emerald-950/95 p-4 space-y-2">
            <Link to="/learn/courses" className="block text-emerald-300 hover:text-white py-2">Browse Courses</Link>
            <Link to="/learn" className="block text-emerald-300 hover:text-white py-2">My Dashboard</Link>
            <button onClick={handleSignOut} className="text-red-400 py-2">Sign Out</button>
          </div>
        )}
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8">
        {children}
      </main>
    </div>
  )
}