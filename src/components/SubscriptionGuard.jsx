import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { Button } from './ui/button'
import { Crown } from 'lucide-react'

const planLimits = {
  free: { leads: 100, funnels: 1, emailCredits: 50, whatsapp: false, ai: false, courses: false, team: false },
  starter: { leads: 500, funnels: 5, emailCredits: 250, whatsapp: true, ai: false, courses: false, team: false },
  professional: { leads: 2000, funnels: 50, emailCredits: 1000, whatsapp: true, ai: true, courses: true, team: true },
  enterprise: { leads: Infinity, funnels: Infinity, emailCredits: Infinity, whatsapp: true, ai: true, courses: true, team: true }
}

export default function SubscriptionGuard({ children, feature, requiredPlan }) {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    if (user) {
      fetchSubscription()
    } else {
      setLoading(false)
    }
  }, [user])

  async function fetchSubscription() {
    const { data } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user?.id)
      .eq('status', 'active')
      .single()
    
    setSubscription(data || { plan_name: 'free', status: 'active' })
    
    // Check access based on feature
    const plan = data?.plan_name || 'free'
    const limits = planLimits[plan]
    
    if (requiredPlan) {
      const planOrder = { free: 0, starter: 1, professional: 2, enterprise: 3 }
      setHasAccess(planOrder[plan] >= planOrder[requiredPlan])
    } else if (feature) {
      setHasAccess(limits[feature] === true)
    } else {
      setHasAccess(true)
    }
    
    setLoading(false)
  }

  if (loading) {
    return <div className="p-8 text-center text-purple-300">Checking access...</div>
  }

  if (!hasAccess) {
    const requiredPlanName = requiredPlan || (feature && 'professional')
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <Crown className="w-16 h-16 mx-auto text-purple-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Upgrade Required</h2>
        <p className="text-purple-300 mb-6">
          This feature requires a {requiredPlanName?.charAt(0).toUpperCase() + requiredPlanName?.slice(1)} plan or higher.
        </p>
        <Link to="/pricing">
          <Button className="bg-purple-600 text-white">View Plans</Button>
        </Link>
      </div>
    )
  }

  return children
}