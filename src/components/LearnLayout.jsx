// src/components/LearnLayout.jsx
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'
import { BookOpen, LogOut, Menu, X, Compass, LifeBuoy, Settings } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

export default function LearnLayout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => setMenuOpen(false), [location.pathname])

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target) && !e.target.closest('[aria-label="Menu"]')) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => { await signOut(); navigate('/login') }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 flex flex-col">
      <nav className="bg-blue-950/50 backdrop-blur-sm border-b border-blue-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg text-blue-300 hover:text-white hover:bg-blue-800/50 focus:outline-none transition" aria-label="Menu">
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <Link to="/learn" className="text-xl font-bold text-white tracking-tight">
                Thinkflow <span className="text-blue-400">Learn</span>
                <span className="text-blue-500 text-xs font-normal ml-1.5">by Thinkora</span>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/learn" className="hidden md:flex items-center gap-1.5 text-sm text-blue-300 hover:text-white transition"><BookOpen className="w-4 h-4" /> Dashboard</Link>
              <Link to="/learn/courses" className="hidden md:flex items-center gap-1.5 text-sm text-blue-300 hover:text-white transition"><Compass className="w-4 h-4" /> Browse</Link>
              <Link to="/support" className="hidden md:flex items-center gap-1.5 text-sm text-blue-300 hover:text-white transition"><LifeBuoy className="w-4 h-4" /> Support</Link>
              <Link to="/learn/settings" className="hidden md:flex items-center gap-1.5 text-sm text-blue-300 hover:text-white transition"><Settings className="w-4 h-4" /> Settings</Link>
              <span className="hidden md:block text-sm text-blue-400 truncate max-w-[80px]" title={user?.email}>{user?.email?.split('@')[0]}</span>
              <Button variant="outline" size="sm" onClick={handleSignOut} className="border-blue-600/50 text-blue-300 hover:bg-blue-800/50 hover:text-white transition">
                <LogOut className="w-4 h-4 mr-1.5" /><span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div ref={menuRef} className="absolute top-16 left-0 w-64 bg-gray-900 border border-blue-800/50 rounded-b-2xl shadow-2xl z-50 overflow-hidden">
            <div className="p-4 border-b border-blue-800/30 bg-blue-900/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">{user?.email?.charAt(0).toUpperCase()}</div>
                <div className="flex-1 min-w-0"><p className="text-white font-medium text-sm truncate">{user?.user_metadata?.full_name || user?.email?.split('@')[0]}</p><p className="text-blue-400 text-xs truncate">{user?.email}</p></div>
              </div>
            </div>
            <div className="p-2">
              <Link to="/learn" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition"><BookOpen className="w-4 h-4 text-blue-400" /> My Dashboard</Link>
              <Link to="/learn/courses" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition"><Compass className="w-4 h-4 text-blue-400" /> Browse Courses</Link>
              <Link to="/support" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition"><LifeBuoy className="w-4 h-4 text-pink-400" /> Support</Link>
              <Link to="/learn/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition"><Settings className="w-4 h-4 text-gray-400" /> Settings</Link>
            </div>
            <div className="border-t border-blue-800/30 p-2">
              <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition"><LogOut className="w-4 h-4" /> Sign Out</button>
            </div>
          </div>
        )}
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">{children}</main>
    </div>
  )
}