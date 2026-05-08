import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ThemeCard from '../components/ui/ThemeCard'
import { Button } from '../components/ui/button'
import { Mail, CheckCircle, XCircle } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ totalFunnels: 0, totalLeads: 0, totalCourses: 0 })
  const [isEmailVerified, setIsEmailVerified] = useState(true)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    fetchStats()
    checkEmailVerification()
  }, [])

  async function fetchStats() {
    const { count: funnels } = await supabase.from('funnels').select('*', { count: 'exact', head: true })
    const { count: leads } = await supabase.from('leads').select('*', { count: 'exact', head: true })
    const { count: courses } = await supabase.from('courses').select('*', { count: 'exact', head: true })
    setStats({ totalFunnels: funnels || 0, totalLeads: leads || 0, totalCourses: courses || 0 })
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
      setResendMessage(error.message)
    } else {
      setResendMessage('Verification email sent! Check your inbox.')
    }
    setResending(false)
  }

  return (
    <div>
      {/* Email Verification Banner */}
      {!isEmailVerified && (
        <div className="mb-6 p-4 bg-yellow-900/30 border border-yellow-700 rounded-lg flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-yellow-400" />
            <div>
              <p className="text-yellow-200 font-medium">Verify your email address</p>
              <p className="text-yellow-300 text-sm">Please verify your email to access all features</p>
            </div>
          </div>
          <Button 
            onClick={resendVerificationEmail} 
            disabled={resending}
            className="bg-yellow-600 text-white hover:bg-yellow-700"
          >
            {resending ? 'Sending...' : 'Resend Email'}
          </Button>
        </div>
      )}
      
      {resendMessage && (
        <div className={`mb-4 p-3 rounded-lg ${resendMessage.includes('sent') ? 'bg-green-900/30 text-green-300 border-green-700' : 'bg-red-900/30 text-red-300 border-red-700'} border`}>
          {resendMessage}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-purple-300 mt-1">Welcome back, {user?.email}</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ThemeCard>
          <h3 className="text-sm font-medium text-purple-300">Total Funnels</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalFunnels}</p>
        </ThemeCard>
        <ThemeCard>
          <h3 className="text-sm font-medium text-purple-300">Total Leads</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalLeads}</p>
        </ThemeCard>
        <ThemeCard>
          <h3 className="text-sm font-medium text-purple-300">Total Courses</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalCourses}</p>
        </ThemeCard>
      </div>
    </div>
  )
}