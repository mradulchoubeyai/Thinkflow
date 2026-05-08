import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Zap, Rocket, Star } from 'lucide-react'
import { Button } from '../components/ui/button'

const plans = [
  {
    id: 'price_starter',
    name: 'Starter',
    price: { monthly: 999, yearly: 799 },
    razorpayPlanId: { monthly: 'plan_starter_monthly', yearly: 'plan_starter_yearly' },
    description: 'Perfect for beginners',
    icon: Zap,
    features: [
      'Up to 1,000 leads',
      '5 funnels',
      'Email campaigns',
      'WhatsApp templates',
      'Basic analytics',
      '24/7 email support'
    ],
    popular: false
  },
  {
    id: 'price_professional',
    name: 'Professional',
    price: { monthly: 2499, yearly: 1999 },
    razorpayPlanId: { monthly: 'plan_professional_monthly', yearly: 'plan_professional_yearly' },
    description: 'Most popular for growing businesses',
    icon: Rocket,
    features: [
      'Up to 10,000 leads',
      'Unlimited funnels',
      'AI generation',
      'Course creation',
      'Advanced analytics',
      'Priority support',
      'API access',
      'Team members (5 seats)'
    ],
    popular: true
  },
  {
    id: 'price_enterprise',
    name: 'Enterprise',
    price: { monthly: 'Custom', yearly: 'Custom' },
    description: 'For large organizations',
    icon: Star,
    features: [
      'Unlimited leads',
      'Unlimited funnels',
      'White-label domains',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
      'Unlimited team seats',
      'Onboarding call'
    ],
    popular: false
  }
]

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [loading, setLoading] = useState(false)

  // Load Razorpay script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async (plan) => {
    if (typeof plan.price[billingCycle] !== 'number') {
      // Custom plan - redirect to contact
      window.location.href = '/contact'
      return
    }

    setLoading(true)

    // Load Razorpay script if not already loaded
    const isScriptLoaded = await loadRazorpayScript()
    if (!isScriptLoaded) {
      alert('Failed to load payment gateway. Please refresh and try again.')
      setLoading(false)
      return
    }

    const amount = plan.price[billingCycle]
    const planName = plan.name
    const planId = plan.razorpayPlanId?.[billingCycle]

    // Create order via backend
    try {
      const response = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount,
          currency: 'INR',
          planId: planId,
          planName: planName,
          billingCycle: billingCycle
        })
      })

      const order = await response.json()

      if (!order.id) {
        throw new Error('Failed to create order')
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Thinkora',
        description: `${planName} Plan - ${billingCycle} subscription`,
        image: '/logo.png',
        order_id: order.id,
        handler: function (response) {
          // Payment successful - redirect to success page
          window.location.href = `/payment-success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}`
        },
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        notes: {
          plan_name: planName,
          billing_cycle: billingCycle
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
    } catch (error) {
      console.error('Payment error:', error)
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 py-16">
      {/* Load Razorpay script meta tag */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" defer />
      
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-purple-300 text-lg max-w-2xl mx-auto">
            Choose the plan that fits your business. No hidden fees. Upgrade or downgrade anytime.
          </p>
          
          {/* Billing Toggle */}
          <div className="inline-flex bg-purple-900/30 rounded-lg p-1 mt-8">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition ${
                billingCycle === 'monthly' ? 'bg-purple-600 text-white' : 'text-purple-300'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition ${
                billingCycle === 'yearly' ? 'bg-purple-600 text-white' : 'text-purple-300'
              }`}
            >
              Yearly <span className="text-green-400 text-xs ml-1">Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, idx) => {
            const Icon = plan.icon
            const isPopular = plan.popular
            const price = typeof plan.price[billingCycle] === 'number' 
              ? `₹${plan.price[billingCycle]}` 
              : plan.price[billingCycle]
            
            return (
              <div
                key={idx}
                className={`bg-purple-900/30 backdrop-blur-sm rounded-xl border ${
                  isPopular ? 'border-purple-500 shadow-lg shadow-purple-500/10' : 'border-purple-800/50'
                } p-6 relative transition hover:transform hover:-translate-y-1`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white text-xs px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-600/20 rounded-lg">
                    <Icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                </div>
                
                <p className="text-purple-300 text-sm mb-4">{plan.description}</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{price}</span>
                  {typeof plan.price[billingCycle] === 'number' && (
                    <span className="text-purple-300">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                  )}
                </div>
                
                <Button 
                  onClick={() => handlePayment(plan)}
                  disabled={loading}
                  className={`w-full ${isPopular ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-800/50 hover:bg-purple-800'} text-white`}
                >
                  {loading ? 'Processing...' : (typeof plan.price[billingCycle] === 'number' ? 'Get Started' : 'Contact Sales')}
                </Button>
                
                <div className="mt-6 pt-6 border-t border-purple-800/50">
                  <p className="text-white text-sm font-medium mb-3">What's included:</p>
                  <ul className="space-y-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-purple-300 text-sm">
                        <Check className="w-4 h-4 text-green-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <div className="bg-purple-900/20 rounded-lg p-6 max-w-2xl mx-auto">
            <p className="text-purple-300 text-sm">
              💳 All payments are processed securely via Razorpay. 
              <br />
              You can pay using Credit/Debit Cards, NetBanking, UPI, or Wallets.
            </p>
          </div>
          <p className="text-purple-300 text-sm mt-4">
            Need a custom plan? <Link to="/contact" className="text-purple-400 underline">Contact our sales team</Link>
          </p>
        </div>
      </div>
    </div>
  )
}