// src/components/SubscriptionGuard.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { Button } from './ui/button'
import { Crown, AlertCircle } from 'lucide-react'

const planLimits = {
  free: { leads: 100, funnels: 1, emailCredits: 50, whatsapp: false, ai: false, courses: false, team: false, analytics: false },
  starter: { leads: 500, funnels: 5, emailCredits: 250, whatsapp: true, ai: false, courses: false, team: false, analytics: false },
  professional: { leads: 2000, funnels: 50, emailCredits: 1000, whatsapp: true, ai: true, courses: true, team: true, analytics: true },
  enterprise: { leads: Infinity, funnels: Infinity, emailCredits: Infinity, whatsapp: true, ai: true, courses: true, team: true, analytics: true }
}

export default function SubscriptionGuard({ children, feature, requiredPlan, showUpgradeMessage = true }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [hasAccess, setHasAccess] = useState(true)

  // Admin check
  const isAdmin = user?.user_metadata?.is_admin === true || user?.email === 'admin@thinkora.com'

  useEffect(() => {
    if (!user) { setLoading(false); return }
    if (isAdmin) { setLoading(false); return } // Admin skips everything
    checkAccess()
  }, [user, feature])

  async function checkAccess() {
    try {
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('plan_name, plan')
        .eq('user_id', user?.id)
        .eq('status', 'active')
        .maybeSingle()
      
      const currentPlan = subData?.plan_name || subData?.plan || 'free'
      const limits = planLimits[currentPlan] || planLimits.free

      if (requiredPlan) {
        const planOrder = { free: 0, starter: 1, professional: 2, enterprise: 3 }
        setHasAccess((planOrder[currentPlan] || 0) >= (planOrder[requiredPlan] || 0))
      } else if (feature && limits[feature] !== undefined) {
        if (typeof limits[feature] === 'boolean') {
          setHasAccess(limits[feature])
        } else if (typeof limits[feature] === 'number') {
          const tableName = feature === 'funnels' ? 'funnels' : feature === 'leads' ? 'leads' : 'email_logs'
          const { count } = await supabase.from(tableName).select('*', { count: 'exact', head: true }).eq('user_id', user?.id)
          setHasAccess((count || 0) < limits[feature])
        }
      } else {
        setHasAccess(true)
      }
    } catch (err) {
      setHasAccess(true) // Graceful degradation
    }
    setLoading(false)
  }

  if (loading) return <div className="p-4 text-center text-purple-300 text-sm">Checking access...</div>

  // Admin bypass
  if (isAdmin) return <>{children}</>

  if (!hasAccess && showUpgradeMessage) {
    const planName = requiredPlan || 'Professional'
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <Crown className="w-16 h-16 mx-auto text-purple-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Upgrade Required</h2>
        <p className="text-purple-300 mb-6">This feature requires a {planName} plan or higher.</p>
        <Link to="/pricing"><Button className="bg-purple-600 text-white">View Plans</Button></Link>
      </div>
    )
  }

  return <>{children}</>
}