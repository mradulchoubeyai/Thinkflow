import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Link } from 'react-router-dom'

const ADMIN_EMAILS = ['mradulchoubey18@gmail.com']

const PLAN_HIERARCHY = { free: 0, starter: 1, pro: 2, enterprise: 3 }

export default function SubscriptionGuard({ children, requiredPlan = 'starter' }) {
  const { user } = useAuth()
  const [sub, setSub] = useState(null)
  const [loading, setLoading] = useState(true)

  // Admins bypass everything
  if (user && (ADMIN_EMAILS.includes(user.email) || user.user_metadata?.is_admin === true)) {
    return <>{children}</>
  }

  useEffect(() => {
    if (!user) { setLoading(false); return }
    supabase
      .from('subscriptions')
      .select('plan_name, status, current_period_end')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
      .then(({ data }) => { setSub(data); setLoading(false) })
  }, [user])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400" />
      </div>
    )
  }

  const userLevel = PLAN_HIERARCHY[sub?.plan_name] ?? 0
  const requiredLevel = PLAN_HIERARCHY[requiredPlan] ?? 1
  const isExpired = sub?.current_period_end && new Date(sub.current_period_end) < new Date()

  if (!sub || userLevel < requiredLevel || isExpired) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-3">Upgrade Required</h2>
          <p className="text-purple-300 mb-6">
            This feature requires a <strong className="text-white capitalize">{requiredPlan}</strong> plan or higher.
          </p>
          <Link
            to="/pricing"
            className="inline-block bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 py-3 rounded-xl transition"
          >
            View Plans →
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}