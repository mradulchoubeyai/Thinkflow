// src/components/SubscriptionGuard.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { Button } from './ui/button'
import { Crown } from 'lucide-react'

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
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    verifyAdmin()
  }, [user, feature])

  async function verifyAdmin() {
    // Check metadata first (fast)
    if (user?.user_metadata?.is_admin === true) {
      setIsAdmin(true)
      setLoading(false)
      return
    }

    // Fallback: Check database directly
    try {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user?.id)
        .single()
      
      if (data?.role === 'admin') {
        setIsAdmin(true)
        setLoading(false)
        return
      }
    } catch (err) {}

    // Not admin — check subscription normally
    await checkAccess()
  }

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
        setHasAccess(typeof limits[feature] === 'boolean' ? limits[feature] : true)
      } else {
        setHasAccess(true)
      }
    } catch (err) {
      setHasAccess(true)
    }
    setLoading(false)
  }

  if (loading) return null // Silent loading

  // Admin sees everything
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