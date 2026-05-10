// src/pages/LearnDashboard.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ThemeCard from '../components/ui/ThemeCard'
import { BookOpen, Play, Trophy, Clock, TrendingUp, GraduationCap, ChevronRight } from 'lucide-react'

export default function LearnDashboard() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 17) setGreeting('Good Afternoon')
    else setGreeting('Good Evening')
    fetchEnrollments()
  }, [])

  async function fetchEnrollments() {
    const { data } = await supabase
      .from('enrollments')
      .select('*, courses(*)')
      .eq('student_id', user?.id)
      .order('created_at', { ascending: false })
    
    if (data) setEnrollments(data)
    setLoading(false)
  }

  const inProgress = enrollments.filter(e => e.progress < 100)
  const completed = enrollments.filter(e => e.progress === 100)
  const totalHours = enrollments.reduce((acc, e) => acc + (e.courses?.duration || 0), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-emerald-400 text-sm font-medium mb-1">{greeting}</p>
        <h1 className="text-3xl font-bold text-white">{user?.user_metadata?.full_name || 'Learner'}</h1>
        <p className="text-gray-400 mt-1">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ThemeCard className="hover:border-emerald-600/50 transition">
          <BookOpen className="w-5 h-5 text-emerald-400 mb-2" />
          <p className="text-2xl font-bold text-white">{enrollments.length}</p>
          <p className="text-gray-400 text-xs">Enrolled Courses</p>
        </ThemeCard>
        <ThemeCard className="hover:border-emerald-600/50 transition">
          <Play className="w-5 h-5 text-blue-400 mb-2" />
          <p className="text-2xl font-bold text-white">{inProgress.length}</p>
          <p className="text-gray-400 text-xs">In Progress</p>
        </ThemeCard>
        <ThemeCard className="hover:border-emerald-600/50 transition">
          <Trophy className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-2xl font-bold text-white">{completed.length}</p>
          <p className="text-gray-400 text-xs">Completed</p>
        </ThemeCard>
        <ThemeCard className="hover:border-emerald-600/50 transition">
          <Clock className="w-5 h-5 text-purple-400 mb-2" />
          <p className="text-2xl font-bold text-white">{totalHours}h</p>
          <p className="text-gray-400 text-xs">Learning Hours</p>
        </ThemeCard>
      </div>

      {/* Continue Learning */}
      {inProgress.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Play className="w-5 h-5 text-emerald-400" /> Continue Learning
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inProgress.map((enrollment) => (
              <Link key={enrollment.id} to={`/learn/courses/${enrollment.course_id}`}>
                <ThemeCard className="hover:border-emerald-600/50 transition group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-600/20 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">{enrollment.courses?.title}</h3>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5 mb-2">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${enrollment.progress}%` }} />
                  </div>
                  <span className="text-emerald-400 text-xs">{enrollment.progress}% complete</span>
                </ThemeCard>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Browse More */}
      <div className="text-center py-8 bg-gradient-to-r from-emerald-900/20 to-teal-900/20 rounded-2xl border border-emerald-800/50">
        <GraduationCap className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-white mb-2">Discover New Courses</h2>
        <p className="text-gray-400 text-sm mb-4">Explore our marketplace of expert-led courses</p>
        <Link to="/learn/courses" className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl hover:bg-emerald-700 transition font-medium">
          Browse Courses <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}