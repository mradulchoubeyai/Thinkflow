import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Zap, Rocket, Star, Crown, Sparkles } from 'lucide-react'
import { Button } from '../components/ui/button'
import { useAuth } from '../context/AuthContext'

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: { monthly: 0, yearly: 0 },
    description: 'Perfect for getting started',
    icon: Zap,
    features: [
      '100 leads',
      '1 funnel',
      '50 email credits/month',
      'Basic support'
    ],
    popular: false,
    color: 'from-gray-600 to-gray-700'
  },
  {
    id: 'starter',
    name: 'Starter',
    price: { monthly: 199, yearly: 1990 },
    description: 'For growing businesses',
    icon: Sparkles,
    features: [
      '500 leads',
      '5 funnels',
      '250 email credits/month',
      'WhatsApp automation',
      'Basic support'
    ],
    popular: false,
    color: 'from-blue-600 to-blue-700'
  },
  {
    id: 'professional',
    name: 'Professional',
    price: { monthly: 699, yearly: 6990 },
    description: 'Most popular for scaling businesses',
    icon: Rocket,
    features: [
      '2,000 leads',
      '50 funnels',
      '1,000 email credits/month',
      'WhatsApp automation',
      'Priority support',
      'AI generation',
      'Course creation'
    ],
    popular: true,
    color: 'from-purple-600 to-purple-700'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: { monthly: 'Custom', yearly: 'Custom' },
    description: 'For large organizations',
    icon: Crown,
    features: [
      'Unlimited leads',
      'Unlimited funnels',
      'Unlimited emails',
      'White-label domains',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee'
    ],
    popular: false,
    color: 'from-amber-600 to-amber-700'
  }
]

export default function Pricing() {
  const { user } = useAuth()
  const [billingCycle, setBillingCycle] = useState('monthly')

  // Calculate yearly savings
  const getYearlySavings = (monthly, yearly) => {
    if (monthly === 0) return 0
    const monthlyTotal = monthly * 12
    return Math.round(((monthlyTotal - yearly) / monthlyTotal) * 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-purple-300 text-lg max-w-2xl mx-auto">
            Select the perfect plan for your business needs. Upgrade or downgrade anytime.
          </p>
          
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
              Yearly <span className="text-green-400 text-xs ml-1">Save up to 20%</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {plans.map((plan, idx) => {
            const Icon = plan.icon
            const isPopular = plan.popular
            const price = typeof plan.price[billingCycle] === 'number' 
              ? `₹${plan.price[billingCycle].toLocaleString()}` 
              : plan.price[billingCycle]
            const yearlySavings = billingCycle === 'yearly' && plan.price.monthly > 0 
              ? getYearlySavings(plan.price.monthly, plan.price.yearly)
              : 0
            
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
                  <div className={`p-2 bg-gradient-to-r ${plan.color} rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                </div>
                
                <p className="text-purple-300 text-sm mb-4">{plan.description}</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{price}</span>
                  {typeof plan.price[billingCycle] === 'number' && (
                    <span className="text-purple-300">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                  )}
                  {yearlySavings > 0 && (
                    <p className="text-green-400 text-xs mt-1">Save {yearlySavings}% annually</p>
                  )}
                </div>
                
                {plan.id !== 'free' && plan.id !== 'enterprise' ? (
                  <Link to={user ? `/checkout/${plan.id}?cycle=${billingCycle}` : '/signup'}>
                    <Button className={`w-full ${isPopular ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-800/50 hover:bg-purple-800'} text-white`}>
                      {user ? 'Get Started' : 'Sign Up'}
                    </Button>
                  </Link>
                ) : plan.id === 'free' ? (
                  <Link to="/signup">
                    <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                      Start Free
                    </Button>
                  </Link>
                ) : (
                  <Link to="/contact">
                    <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                      Contact Sales
                    </Button>
                  </Link>
                )}
                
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

        <div className="mt-16 text-center">
          <div className="bg-purple-900/20 rounded-lg p-6 max-w-2xl mx-auto">
            <p className="text-purple-300 text-sm">
              💳 All plans include a 14-day free trial. No commitment, cancel anytime.
              <br />
              Secure payments powered by Razorpay.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}