import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { CreditCard, Calendar, Download, RefreshCw, AlertCircle, CheckCircle, XCircle, History } from 'lucide-react'

export default function Billing() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [subscription, setSubscription] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [subscriptionHistory, setSubscriptionHistory] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBillingData()
  }, [])

  async function fetchBillingData() {
    setLoading(true)
    
    // Fetch current subscription
    const { data: subData, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user?.id)
      .eq('status', 'active')
      .maybeSingle()
    
    if (!subError && subData) {
      setSubscription(subData)
    }
    
    // Fetch invoices
    const { data: invData, error: invError } = await supabase
      .from('invoices')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
    
    if (!invError && invData) {
      setInvoices(invData)
    }
    
    // Fetch subscription history (all past subscriptions)
    const { data: historyData, error: historyError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
    
    if (!historyError && historyData) {
      setSubscriptionHistory(historyData)
    }
    
    setLoading(false)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPlanBadge = (planName) => {
    const colors = {
      free: 'bg-gray-600',
      starter: 'bg-blue-600',
      professional: 'bg-purple-600',
      enterprise: 'bg-amber-600'
    }
    return colors[planName?.toLowerCase()] || 'bg-gray-600'
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Billing & Subscription</h1>
        <p className="text-purple-300 mt-1">Manage your plan, payment methods, and view history</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Current Plan */}
      <ThemeCard className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Current Plan</h2>
        
        {subscription ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPlanBadge(subscription.plan_name)} text-white mb-2`}>
                  {subscription.plan_name?.charAt(0).toUpperCase() + subscription.plan_name?.slice(1)}
                </span>
                <p className="text-white text-sm capitalize">{subscription.billing_cycle} billing</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">₹{subscription.amount}/{subscription.billing_cycle === 'monthly' ? 'month' : 'year'}</p>
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full mt-1 ${
                  subscription.status === 'active' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                }`}>
                  {subscription.status === 'active' && <CheckCircle className="w-3 h-3" />}
                  {subscription.status}
                </span>
              </div>
            </div>
            
            {subscription.current_period_end && (
              <div className="flex items-center gap-2 text-sm text-purple-300">
                <Calendar className="w-4 h-4" />
                Next billing date: {formatDate(subscription.current_period_end)}
              </div>
            )}
            
            <div className="flex flex-wrap gap-3 pt-2">
              {subscription.plan_name !== 'free' && (
                <>
                  <Link to="/pricing">
                    <Button className="bg-purple-600 text-white">Upgrade Plan</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-purple-300 mb-4">You are on the Free plan</p>
            <Link to="/pricing">
              <Button className="bg-purple-600 text-white">View Plans</Button>
            </Link>
          </div>
        )}
      </ThemeCard>

      {/* Subscription History */}
      <ThemeCard>
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Subscription History</h2>
        </div>
        
        {subscriptionHistory.length > 1 ? (
          <div className="space-y-3">
            {subscriptionHistory.map((sub) => (
              <div key={sub.id} className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg">
                <div>
                  <p className="text-white font-medium capitalize">{sub.plan_name} Plan</p>
                  <p className="text-xs text-purple-400">{formatDate(sub.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-medium">₹{sub.amount}/{sub.billing_cycle === 'monthly' ? 'month' : 'year'}</p>
                  <span className={`text-xs ${
                    sub.status === 'active' ? 'text-green-400' : 
                    sub.status === 'cancelled' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {sub.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-purple-300">No subscription history yet</p>
            <p className="text-xs text-purple-400 mt-1">Your first subscription will appear here</p>
          </div>
        )}
      </ThemeCard>

      {/* Invoice History */}
      <ThemeCard className="mt-6">
        <h2 className="text-lg font-semibold text-white mb-4">Invoice History</h2>
        {invoices.length > 0 ? (
          <div className="space-y-2">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg">
                <div>
                  <p className="text-white">{formatDate(invoice.created_at)}</p>
                  <p className="text-xs text-purple-400 capitalize">{invoice.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-medium">₹{invoice.amount}</p>
                  {invoice.invoice_url && (
                    <a href={invoice.invoice_url} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                      <Download className="w-3 h-3" /> PDF
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-purple-300">No invoices yet</p>
            <p className="text-xs text-purple-400 mt-1">Invoices will appear here after your first payment</p>
          </div>
        )}
      </ThemeCard>

      {/* Support Note */}
      <div className="mt-6 text-center">
        <p className="text-xs text-purple-400">
          Need help with billing? <Link to="/support" className="text-purple-300 underline">Contact support</Link>
        </p>
      </div>
    </div>
  )
}