// src/pages/RoleSelect.jsx
import { useNavigate } from 'react-router-dom'
import { 
  Briefcase, 
  GraduationCap, 
  ArrowRight,
  Sparkles,
  Users,
  BarChart3,
  MessageCircle,
  BookOpen,
  Play,
  Trophy,
  Clock
} from 'lucide-react'

export default function RoleSelect() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">Welcome to Thinkora</h1>
          <p className="text-purple-300 text-lg">Choose your path to get started</p>
        </div>

        {/* Two Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Entrepreneur Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-purple-700/50 bg-gradient-to-br from-purple-900/60 to-violet-900/60 backdrop-blur-sm p-8 hover:border-purple-500 hover:scale-[1.02] transition-all cursor-pointer"
            onClick={() => navigate('/signup?role=entrepreneur')}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-500/20 transition" />
            
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-purple-600/30 flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-purple-300" />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">I'm an Entrepreneur</h2>
              <p className="text-purple-300 text-sm mb-6">Grow your business with marketing tools</p>
              
              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <BarChart3 className="w-4 h-4 text-purple-400" /> AI-Powered Funnel Builder
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Users className="w-4 h-4 text-purple-400" /> Lead Management CRM
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <MessageCircle className="w-4 h-4 text-purple-400" /> WhatsApp & Email Marketing
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Sparkles className="w-4 h-4 text-purple-400" /> AI Automation
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-purple-400 group-hover:text-purple-300 transition font-medium">
                Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          </div>

          {/* Student Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-700/50 bg-gradient-to-br from-emerald-900/60 to-teal-900/60 backdrop-blur-sm p-8 hover:border-emerald-500 hover:scale-[1.02] transition-all cursor-pointer"
            onClick={() => navigate('/signup?role=student')}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/20 transition" />
            
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600/30 flex items-center justify-center mb-6">
                <GraduationCap className="w-8 h-8 text-emerald-300" />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">I'm a Student</h2>
              <p className="text-emerald-300 text-sm mb-6">Learn new skills from expert-led courses</p>
              
              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <BookOpen className="w-4 h-4 text-emerald-400" /> Premium Video Courses
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Play className="w-4 h-4 text-emerald-400" /> Learn at Your Own Pace
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Trophy className="w-4 h-4 text-emerald-400" /> Certificates on Completion
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Clock className="w-4 h-4 text-emerald-400" /> Lifetime Access
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-emerald-400 group-hover:text-emerald-300 transition font-medium">
                Start Learning <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          </div>
        </div>

        {/* Already have account */}
        <p className="text-center text-gray-500 mt-8 text-sm">
          Already have an account?{' '}
          <a href="/login" className="text-purple-400 hover:text-purple-300 underline">Sign in</a>
        </p>
      </div>
    </div>
  )
}