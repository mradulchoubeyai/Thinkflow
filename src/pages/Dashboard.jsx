// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import { Button } from '../components/ui/button'
import { 
  Mail, 
  CheckCircle, 
  XCircle, 
  Home, 
  Users, 
  GraduationCap,
  TrendingUp,
  ArrowRight,
  Plus,
  MessageCircle,
  Calendar,
  Clock,
  RefreshCw,
  Zap,
  BarChart3,
  Send,
  Sparkles
} from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ 
    totalFunnels: 0, 
    totalLeads: 0, 
    totalCourses: 0,
    totalEmails: 0,
    totalWhatsApp: 0,
    newLeadsThisWeek: 0,
    conversionRate: 0
  })
  const [recentLeads, setRecentLeads] = useState([])
  const [recentFunnels, setRecentFunnels] = useState([])
  const [isEmailVerified, setIsEmailVerified] = useState(true)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 17) setGreeting('Good Afternoon')
    else setGreeting('Good Evening')
    
    fetchAllData()
    checkEmailVerification()
  }, [])

  async function fetchAllData() {
    setLoading(true)
    
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    const userId = currentUser?.id

    // Funnels
    const { count: funnels, data: funnelData } = await supabase
      .from('funnels')
      .select('*', { count: 'exact', head: false })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(3)

    // Leads
    const { count: leads, data: leadData } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: false })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5)

    // New leads this week
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const { count: newLeads } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', weekAgo.toISOString())

    // Courses
    const { count: courses } = await supabase
      .from('courses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)

    // Email logs this month
    const monthStart = new Date()
    monthStart.setDate(1)
    monthStart.setHours(0, 0, 0, 0)
    const { count: emails } = await supabase
      .from('email_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', monthStart.toISOString())

    // WhatsApp messages
    const { count: whatsapp } = await supabase
      .from('whatsapp_messages')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)

    // Conversion rate (qualified leads / total leads)
    const { count: qualified } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'qualified')

    setStats({
      totalFunnels: funnels || 0,
      totalLeads: leads || 0,
      totalCourses: courses || 0,
      totalEmails: emails || 0,
      totalWhatsApp: whatsapp || 0,
      newLeadsThisWeek: newLeads || 0,
      conversionRate: leads > 0 ? Math.round(((qualified || 0) / leads) * 100) : 0
    })
    setRecentLeads(leadData || [])
    setRecentFunnels(funnelData || [])
    setLoading(false)
  }

  async function checkEmailVerification() {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    setIsEmailVerified(currentUser?.email_confirmed_at ? true : false)
  }

  async function resendVerificationEmail() {
    setResending(true)
    setResendMessage('')
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user?.email,
    })
    if (error) {
      setResendMessage('❌ ' + error.message)
    } else {
      setResendMessage('✅ Verification email sent! Check your inbox.')
    }
    setResending(false)
  }

  const quickActions = [
    { path: '/funnels/new', icon: Plus, label: 'Create Funnel', color: 'from-purple-600 to-violet-600', desc: 'Build a new landing page' },
    { path: '/email-campaigns', icon: Send, label: 'Send Campaign', color: 'from-pink-600 to-rose-600', desc: 'Email your leads' },
    { path: '/whatsapp-templates', icon: MessageCircle, label: 'WhatsApp', color: 'from-green-600 to-emerald-600', desc: 'Message templates' },
    { path: '/courses', icon: GraduationCap, label: 'New Course', color: 'from-blue-600 to-cyan-600', desc: 'Create online course' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    )
  }

  return (
    <div>
      {/* Email Verification Banner */}
      {!isEmailVerified && (
        <div className="mb-6 p-4 bg-yellow-900/30 border border-yellow-700/50 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-600/20 flex items-center justify-center">
              <Mail className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-yellow-200 font-semibold">Verify your email address</p>
              <p className="text-yellow-300/80 text-sm">Check {user?.email} for the verification link</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {resendMessage && (
              <span className="text-sm text-green-400">{resendMessage}</span>
            )}
            <Button 
              onClick={resendVerificationEmail} 
              disabled={resending}
              size="sm"
              className="bg-yellow-600 text-white hover:bg-yellow-700 whitespace-nowrap"
            >
              {resending ? 'Sending...' : 'Resend Email'}
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <p className="text-purple-400 text-sm font-medium mb-1">{greeting}</p>
        <h1 className="text-3xl font-bold text-white">
          {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
        </h1>
        <p className="text-purple-300 mt-1">Here's what's happening with your business today</p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.path}
              to={action.path}
              className={`bg-gradient-to-br ${action.color} rounded-xl p-4 hover:scale-[1.02] transition-transform shadow-lg group`}
            >
              <action.icon className="w-6 h-6 text-white mb-3" />
              <p className="text-white font-semibold text-sm">{action.label}</p>
              <p className="text-white/70 text-xs mt-0.5">{action.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ThemeCard className="hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
              <Home className="w-5 h-5 text-purple-400" />
            </div>
            <TrendingUp className="w-4 h-4 text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalFunnels}</p>
          <p className="text-sm text-purple-300">Total Funnels</p>
        </ThemeCard>

        <ThemeCard className="hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-xs text-green-400 bg-green-900/30 px-2 py-0.5 rounded-full">
              +{stats.newLeadsThisWeek} this week
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalLeads}</p>
          <p className="text-sm text-purple-300">Total Leads</p>
        </ThemeCard>

        <ThemeCard className="hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-green-400" />
            </div>
            <Zap className="w-4 h-4 text-yellow-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalEmails + stats.totalWhatsApp}</p>
          <p className="text-sm text-purple-300">Messages Sent</p>
        </ThemeCard>

        <ThemeCard className="hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-amber-600/20 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{stats.conversionRate}%</p>
          <p className="text-sm text-purple-300">Conversion Rate</p>
        </ThemeCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <ThemeCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              Recent Leads
            </h3>
            <Link to="/leads" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentLeads.length > 0 ? (
            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg hover:bg-purple-900/30 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 text-xs font-bold">
                      {lead.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{lead.name || 'Unknown'}</p>
                      <p className="text-gray-400 text-xs">{lead.email || 'No email'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      lead.status === 'new' ? 'bg-blue-900/50 text-blue-300' :
                      lead.status === 'qualified' ? 'bg-green-900/50 text-green-300' :
                      'bg-gray-800 text-gray-400'
                    }`}>{lead.status}</span>
                    <span className="text-gray-500 text-xs">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No leads yet</p>
              <Link to="/funnels/new" className="text-purple-400 text-sm hover:underline mt-1 inline-block">
                Create a funnel to capture leads
              </Link>
            </div>
          )}
        </ThemeCard>

        {/* Recent Funnels */}
        <ThemeCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <Home className="w-4 h-4 text-purple-400" />
              Recent Funnels
            </h3>
            <Link to="/funnels" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentFunnels.length > 0 ? (
            <div className="space-y-3">
              {recentFunnels.map((funnel) => (
                <Link
                  key={funnel.id}
                  to={`/funnel/${funnel.slug}`}
                  className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg hover:bg-purple-900/30 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-600/20 flex items-center justify-center text-purple-400">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium group-hover:text-purple-300 transition">
                        {funnel.title}
                      </p>
                      <p className="text-gray-500 text-xs">/{funnel.slug}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-purple-400 transition" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Home className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No funnels yet</p>
              <Link to="/funnels/new" className="text-purple-400 text-sm hover:underline mt-1 inline-block">
                Create your first funnel
              </Link>
            </div>
          )}
        </ThemeCard>
      </div>

      {/* Bottom CTA */}
      {stats.totalLeads === 0 && stats.totalFunnels === 0 && (
        <div className="mt-8 p-8 bg-gradient-to-r from-purple-900/40 to-violet-900/40 rounded-2xl border border-purple-700/50 text-center">
          <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Ready to Get Started?</h2>
          <p className="text-purple-300 mb-6 max-w-md mx-auto">
            Create your first funnel, capture leads, and grow your business with Thinkora's AI-powered tools.
          </p>
          <Link to="/funnels/new">
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 text-lg">
              <Sparkles className="w-5 h-5 mr-2" />
              Create Your First Funnel
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}