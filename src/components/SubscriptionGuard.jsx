import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { Button } from './ui/button'
import { Crown, AlertCircle } from 'lucide-react'

const planLimits = {
  free: { 
    leads: 100, 
    funnels: 1, 
    emailCredits: 50, 
    whatsapp: false, 
    ai: false, 
    courses: false, 
    team: false,
    analytics: false
  },
  starter: { 
    leads: 500, 
    funnels: 5, 
    emailCredits: 250, 
    whatsapp: true, 
    ai: false, 
    courses: false, 
    team: false,
    analytics: false
  },
  professional: { 
    leads: 2000, 
    funnels: 50, 
    emailCredits: 1000, 
    whatsapp: true, 
    ai: true, 
    courses: true, 
    team: true,
    analytics: true
  },
  enterprise: { 
    leads: Infinity, 
    funnels: Infinity, 
    emailCredits: Infinity, 
    whatsapp: true, 
    ai: true, 
    courses: true, 
    team: true,
    analytics: true
  }
}

// 🔧 TEMPORARY BYPASS FLAG - Set to false to re-enable subscription checks
const BYPASS_ALL = true

export default function SubscriptionGuard({ children, feature, requiredPlan, showUpgradeMessage = true, currentCount = null }) {
  // 🔧 Skip everything if bypass is enabled
  if (BYPASS_ALL) return <>{children}</>

  const { user } = useAuth()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hasAccess, setHasAccess] = useState(true)
  const [currentUsage, setCurrentUsage] = useState(0)
  const [limit, setLimit] = useState(Infinity)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (user) {
      fetchSubscriptionAndUsage()
    } else {
      setLoading(false)
    }
  }, [user, feature])

  async function fetchSubscriptionAndUsage() {
    try {
      // Fetch current subscription with fallback
      const { data: subData, error: subError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user?.id)
        .eq('status', 'active')
        .maybeSingle()
      
      if (subError) {
        console.warn('Subscription query warning:', subError.message)
        // Fallback: assume free plan
        setSubscription({ plan_name: 'free', status: 'active' })
      } else {
        setSubscription(subData || { plan_name: 'free', status: 'active' })
      }
      
      const currentPlan = subData?.plan_name || subData?.plan || 'free'
      const limits = planLimits[currentPlan] || planLimits.free
      
      // Fetch current usage counts based on feature
      if (feature === 'leads') {
        const { count, error: countError } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user?.id)
        if (!countError) {
          setCurrentUsage(count || 0)
          setLimit(limits.leads)
        }
      }
      
      if (feature === 'funnels') {
        const { count, error: countError } = await supabase
          .from('funnels')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user?.id)
        if (!countError) {
          setCurrentUsage(count || 0)
          setLimit(limits.funnels)
        }
      }
      
      if (feature === 'emailCredits') {
        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0, 0, 0, 0)
        
        const { count, error: countError } = await supabase
          .from('email_logs')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user?.id)
          .gte('created_at', startOfMonth.toISOString())
        if (!countError) {
          setCurrentUsage(count || 0)
          setLimit(limits.emailCredits)
        }
      }
      
      // Check access based on feature
      if (requiredPlan) {
        const planOrder = { free: 0, starter: 1, professional: 2, enterprise: 3 }
        setHasAccess((planOrder[currentPlan] || 0) >= (planOrder[requiredPlan] || 0))
      } else if (feature && limits[feature] !== undefined) {
        if (typeof limits[feature] === 'boolean') {
          setHasAccess(limits[feature])
        } else if (typeof limits[feature] === 'number') {
          setHasAccess(currentUsage < limits[feature])
        }
      } else {
        setHasAccess(true)
      }
    } catch (err) {
      console.error('Error fetching subscription:', err)
      // On error, allow access (graceful degradation)
      setHasAccess(true)
      setError(true)
    }
    
    setLoading(false)
  }

  if (loading) {
    return <div className="p-8 text-center text-purple-300">Checking access...</div>
  }

  if (error) {
    // If there was an error, just show the content
    return <>{children}</>
  }

  if (!hasAccess && showUpgradeMessage) {
    const requiredPlanName = requiredPlan || (feature === 'whatsapp' ? 'starter' : 'professional')
    const isLimitReached = currentUsage >= limit && limit !== Infinity
    
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <Crown className="w-16 h-16 mx-auto text-purple-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">
          {isLimitReached ? 'Limit Reached' : 'Upgrade Required'}
        </h2>
        {isLimitReached ? (
          <p className="text-purple-300 mb-6">
            You've reached your {feature} limit ({currentUsage}/{limit === Infinity ? '∞' : limit}). 
            Upgrade to get more!
          </p>
        ) : (
          <p className="text-purple-300 mb-6">
            This feature requires a {requiredPlanName?.charAt(0).toUpperCase() + requiredPlanName?.slice(1)} plan or higher.
          </p>
        )}
        <Link to="/pricing">
          <Button className="bg-purple-600 text-white">View Plans</Button>
        </Link>
      </div>
    )
  }

  const isApproachingLimit = !loading && limit !== Infinity && currentUsage >= limit * 0.8 && currentUsage < limit
  
  return (
    <div>
      {isApproachingLimit && (
        <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg text-yellow-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          You've used {currentUsage} out of {limit} {feature}. Consider upgrading to avoid interruption.
          <Link to="/pricing" className="underline ml-auto">Upgrade</Link>
        </div>
      )}
      {children}
    </div>
  )
}