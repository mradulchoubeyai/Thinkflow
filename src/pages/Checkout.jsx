import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { CreditCard, Zap, Shield, CheckCircle, Banknote, Smartphone, Landmark, Loader2 } from 'lucide-react'
import { loadRazorpayScript, formatCurrency } from '../lib/razorpay'

const planDetails = {
  price_starter: { 
    name: 'Starter', 
    monthly: 999, 
    yearly: 799, 
    features: ['1,000 leads', '5 funnels', 'Email campaigns', 'WhatsApp templates', 'Basic analytics'] 
  },
  price_professional: { 
    name: 'Professional', 
    monthly: 2499, 
    yearly: 1999, 
    features: ['10,000 leads', 'Unlimited funnels', 'AI generation', 'Course creation', 'Priority support', 'API access'] 
  },
}

export default function Checkout() {
  const { planId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const billingCycle = searchParams.get('cycle') || 'monthly'
  const plan = planDetails[planId]
  
  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
    if (!plan) {
      navigate('/pricing')
    }
  }, [user, plan, navigate])

  const handlePayment = async () => {
    setLoading(true)
    setError('')

    // Load Razorpay script
    const isScriptLoaded = await loadRazorpayScript()
    if (!isScriptLoaded) {
      setError('Failed to load payment gateway. Please refresh and try again.')
      setLoading(false)
      return
    }

    const amount = (billingCycle === 'monthly' ? plan.monthly : plan.yearly) * 100 // Convert to paise
    const planName = plan.name

    try {
      // Create order via backend
      const response = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          receipt: `order_${Date.now()}`,
          notes: {
            plan_name: planName,
            billing_cycle: billingCycle,
            user_id: user.id,
            user_email: user.email
          }
        })
      })

      const order = await response.json()

      if (!order.id) {
        throw new Error(order.error || 'Failed to create order')
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Thinkora',
        description: `${planName} Plan - ${billingCycle} subscription`,
        image: '/thinkora-logo.png',
        order_id: order.id,
        handler: async function (response) {
          // Verify payment with backend
          const verifyResponse = await fetch('/api/verify-razorpay-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          })
          
          const verification = await verifyResponse.json()
          
          if (verification.success) {
            // Payment verified - redirect to success page
            window.location.href = `/payment-success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}&amount=${amount/100}&plan=${planName}&cycle=${billingCycle}`
          } else {
            setError('Payment verification failed. Please contact support.')
            setLoading(false)
          }
        },
        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email,
          contact: ''
        },
        notes: {
          plan_name: planName,
          billing_cycle: billingCycle,
          user_id: user.id
        },
        theme: {
          color: '#7c3aed'
        },
        modal: {
          ondismiss: function() {
            setLoading(false)
          }
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (err) {
      console.error('Payment error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (!plan) return null

  const amount = billingCycle === 'monthly' ? plan.monthly : plan.yearly
  const formattedAmount = formatCurrency(amount)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Order Summary</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-purple-800/50">
                <div>
                  <p className="text-white font-semibold">{plan.name} Plan</p>
                  <p className="text-sm text-purple-300 capitalize">{billingCycle} billing</p>
                </div>
                <p className="text-white font-bold">{formattedAmount}</p>
              </div>
              
              <div className="space-y-2">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-purple-300 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    {feature}
                  </div>
                ))}
              </div>
              
              <div className="pt-3 border-t border-purple-800/50">
                <div className="flex justify-between items-center">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-xl font-bold text-white">{formattedAmount}</span>
                </div>
                <p className="text-xs text-purple-400 mt-1">Inclusive of all taxes</p>
              </div>
            </div>
          </div>
          
          {/* Payment Form */}
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Payment Details</h2>
            
            {error && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-purple-300 mb-1">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full bg-gray-800/50 border border-purple-700 rounded-lg px-4 py-2 text-gray-400 cursor-not-allowed"
                />
              </div>
              
              <div className="bg-purple-900/20 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-purple-300 text-sm">
                  <Shield className="w-4 h-4 text-green-400" />
                  Secure payment powered by Razorpay
                </div>
                <div className="flex items-center gap-2 text-purple-300 text-sm">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Instant access after payment
                </div>
              </div>

              {/* Payment Methods Accepted */}
              <div className="bg-purple-900/20 rounded-lg p-4">
                <p className="text-purple-300 text-sm mb-3">We accept:</p>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-1 text-purple-300 text-xs">
                    <CreditCard className="w-3 h-3" /> Cards
                  </div>
                  <div className="flex items-center gap-1 text-purple-300 text-xs">
                    <Banknote className="w-3 h-3" /> NetBanking
                  </div>
                  <div className="flex items-center gap-1 text-purple-300 text-xs">
                    <Smartphone className="w-3 h-3" /> UPI
                  </div>
                  <div className="flex items-center gap-1 text-purple-300 text-xs">
                    <Landmark className="w-3 h-3" /> Wallets
                  </div>
                </div>
              </div>
              
              <Button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-purple-600 text-white hover:bg-purple-700 py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay {formattedAmount}
                  </>
                )}
              </Button>
              
              <p className="text-xs text-purple-400 text-center">
                By completing this purchase, you agree to our Terms of Service and Privacy Policy.
                <br />
                Your subscription will automatically renew unless cancelled.
                You can cancel anytime from your billing settings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}