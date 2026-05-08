import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { CreditCard, Calendar, Download, RefreshCw, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

export default function Billing() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [subscription, setSubscription] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBillingData()
  }, [])

  async function fetchBillingData() {
    setLoading(true)
    
    // Fetch subscription
    const { data: subData, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user?.id)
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
    
    // Fetch payment methods (from Razorpay via backend)
    try {
      const response = await fetch('/api/get-payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id })
      })
      const data = await response.json()
      if (data.methods) {
        setPaymentMethods(data.methods)
      }
    } catch (err) {
      console.error('Failed to fetch payment methods:', err)
    }
    
    setLoading(false)
  }

  async function handleManageSubscription() {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id }),
      })
      
      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        setError(data.error || 'Failed to open billing portal')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  async function handleCancelSubscription() {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return
    }
    
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          subscriptionId: subscription?.id,
          razorpaySubscriptionId: subscription?.razorpay_subscription_id 
        }),
      })
      
      const data = await response.json()
      if (data.success) {
        await fetchBillingData()
        alert('Subscription will be cancelled at the end of your billing period')
      } else {
        setError(data.error || 'Failed to cancel subscription')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  async function downloadInvoice(invoice) {
    if (invoice.pdf_url) {
      window.open(invoice.pdf_url, '_blank')
    } else {
      alert('PDF not available yet')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Billing & Subscription</h1>
        <p className="text-purple-300 mt-1">Manage your payment methods and subscription</p>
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
                <p className="text-white font-medium">{subscription.plan_name || 'Professional'}</p>
                <p className="text-sm text-purple-300 capitalize">{subscription.billing_cycle} billing</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">₹{subscription.amount}/{subscription.billing_cycle === 'monthly' ? 'month' : 'year'}</p>
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full mt-1 ${
                  subscription.status === 'active' ? 'bg-green-900/50 text-green-300' : 
                  subscription.status === 'cancelled' ? 'bg-yellow-900/50 text-yellow-300' : 
                  'bg-red-900/50 text-red-300'
                }`}>
                  {subscription.status === 'active' && <CheckCircle className="w-3 h-3" />}
                  {subscription.status === 'cancelled' && <XCircle className="w-3 h-3" />}
                  {subscription.status}
                </span>
              </div>
            </div>
            
            {subscription.current_period_end && (
              <div className="flex items-center gap-2 text-sm text-purple-300">
                <Calendar className="w-4 h-4" />
                {subscription.status === 'cancelled' ? 'Expires on' : 'Next billing date'}: {formatDate(subscription.current_period_end)}
              </div>
            )}
            
            <div className="flex flex-wrap gap-3 pt-2">
              {subscription.status === 'active' && (
                <>
                  <Button onClick={handleManageSubscription} disabled={loading} className="bg-purple-600 text-white">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Manage Subscription
                  </Button>
                  <Button onClick={handleCancelSubscription} disabled={loading} variant="outline" className="border-red-600 text-red-400 hover:bg-red-900/30">
                    Cancel Subscription
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-purple-300 mb-4">You are on the Free plan</p>
            <Link to="/pricing">
              <Button className="bg-purple-600 text-white">Upgrade to Pro</Button>
            </Link>
          </div>
        )}
      </ThemeCard>

      {/* Payment Methods */}
      <ThemeCard className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Payment Methods</h2>
        {paymentMethods.length > 0 ? (
          paymentMethods.map((method, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg mb-2">
              <div className="flex items-center gap-3">
                <CreditCard className="w-8 h-8 text-purple-400" />
                <div>
                  <p className="text-white font-medium">{method.type}</p>
                  <p className="text-xs text-purple-400">•••• {method.last4}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="border-purple-600 text-purple-300">
                Remove
              </Button>
            </div>
          ))
        ) : (
          <div className="text-center py-6">
            <p className="text-purple-300 mb-4">No payment methods saved</p>
          </div>
        )}
        <Link to="/pricing">
          <Button variant="outline" className="mt-3 w-full border-purple-600 text-purple-300">
            + Add Payment Method
          </Button>
        </Link>
      </ThemeCard>

      {/* Invoice History */}
      <ThemeCard>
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
                  <button 
                    onClick={() => downloadInvoice(invoice)}
                    className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> PDF
                  </button>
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