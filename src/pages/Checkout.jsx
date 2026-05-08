import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { CreditCard, Zap, Shield, CheckCircle, Banknote, Smartphone, Landmark, Loader2 } from 'lucide-react'

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const planDetails = {
  price_starter: { 
    name: 'Starter', 
    monthly: 199, 
    yearly: 1990, 
    features: ['500 leads', '5 funnels', '250 email credits', 'WhatsApp automation'] 
  },
  price_professional: { 
    name: 'Professional', 
    monthly: 699, 
    yearly: 6990, 
    features: ['2000 leads', '50 funnels', '1000 email credits', 'WhatsApp automation', 'AI generation', 'Priority support'] 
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
    alert('Payment integration in progress. Please contact support.')
    setLoading(false)
  }

  if (!plan) return null

  const amount = billingCycle === 'monthly' ? plan.monthly : plan.yearly
  const formattedAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8">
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
              </div>
            </div>
          </div>
          
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Payment Details</h2>
            {error && <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">{error}</div>}
            <Button onClick={handlePayment} disabled={loading} className="w-full bg-purple-600 text-white hover:bg-purple-700 py-3">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
              {loading ? 'Processing...' : `Pay ${formattedAmount}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}