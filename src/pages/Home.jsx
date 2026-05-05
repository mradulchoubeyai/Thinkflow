// src/pages/Home.jsx - Complete Purple Gradient Theme
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'

export default function Home() {
  const features = [
    { icon: '🚀', title: 'AI Funnel Builder', description: 'Generate complete websites from a single sentence. No coding needed.' },
    { icon: '📊', title: 'Smart CRM', description: 'Track leads, manage contacts, and automate follow-ups.' },
    { icon: '✉️', title: 'Email Marketing', description: 'Send campaigns, track opens, and nurture leads.' },
    { icon: '💬', title: 'WhatsApp Automation', description: 'Connect with customers instantly via WhatsApp.' },
    { icon: '🎓', title: 'Course Platform', description: 'Create and sell online courses with ease.' },
    { icon: '👥', title: 'Team Management', description: 'Collaborate with your team in real-time.' },
  ]

  const pricing = [
    {
      name: 'Starter',
      price: '₹999',
      period: '/month',
      features: ['1,000 leads', '5 funnels', 'Email campaigns', 'Basic support']
    },
    {
      name: 'Professional',
      price: '₹2,499',
      period: '/month',
      features: ['10,000 leads', 'Unlimited funnels', 'AI generation', 'Priority support'],
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: ['Unlimited leads', 'White-label', 'Dedicated support', 'Custom integrations']
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 text-white">
      {/* Glow Effects */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-white tracking-tight">Thinkora</Link>
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/features" className="text-gray-300 hover:text-white transition text-sm font-medium">Features</Link>
          <Link to="/about" className="text-gray-300 hover:text-white transition text-sm font-medium">About</Link>
          <Link to="/blog" className="text-gray-300 hover:text-white transition text-sm font-medium">Blog</Link>
          <Link to="/pricing" className="text-gray-300 hover:text-white transition text-sm font-medium">Pricing</Link>
          <div className="w-px h-5 bg-gray-600" />
          <Link to="/login" className="text-gray-300 hover:text-white transition text-sm font-medium">Log In</Link>
          <Link to="/signup">
            <Button className="bg-white text-purple-900 hover:bg-gray-100 px-5 py-2 rounded-lg text-sm font-medium">
              Join Now
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-32 md:pt-28 md:pb-40">
        <h1 className="max-w-5xl mx-auto text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight">
          All the strategy, automation, and creative firepower you've ever wished for —
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-300">
            {" "}gathered in one place.
          </span>
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mt-6 max-w-2xl mx-auto">Not magic. Just Thinkora.</p>
        <div className="mt-10">
          <Link to="/signup">
            <Button className="bg-white text-purple-900 hover:bg-gray-100 px-8 py-3 rounded-xl text-base font-semibold shadow-lg">
              Get Started
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Everything You Need to Grow</h2>
            <p className="text-gray-300 mt-4 max-w-2xl mx-auto">Powerful tools, beautifully integrated into one seamless platform</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6 hover:bg-purple-900/40 transition">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quote Section */}
      <div className="relative z-10 bg-purple-950/30 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <blockquote className="text-xl md:text-2xl text-gray-300 italic max-w-3xl mx-auto">
            “Marketing is no longer about the stuff that you make, but about the stories you tell — and the speed at which you tell them.”
          </blockquote>
          <p className="text-gray-400 mt-4">— Inspired by Seth Godin</p>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="relative z-10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Simple, Transparent Pricing</h2>
            <p className="text-gray-300 mt-4">Choose the plan that fits your business</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricing.map((plan, idx) => (
              <div key={idx} className={`bg-purple-900/30 backdrop-blur-sm rounded-xl border ${plan.popular ? 'border-purple-500' : 'border-purple-800/50'} p-6 relative`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white text-xs px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
                <div className="mt-4 mb-4">
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2 text-gray-300 text-sm">
                      <span className="text-purple-400">✓</span> {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/signup">
                  <Button className={`w-full ${plan.popular ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-800/50 hover:bg-purple-800'} text-white`}>
                    Get Started
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative z-10 bg-purple-950/30 py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Ready to Scale Your Business?</h2>
          <p className="text-gray-300 mb-6">Join thousands of entrepreneurs who use Thinkora daily.</p>
          <Link to="/signup">
            <Button className="bg-white text-purple-900 hover:bg-gray-100 px-8 py-3 rounded-xl text-base font-semibold">
              Start Your Free Trial
            </Button>
          </Link>
          <p className="text-gray-400 text-sm mt-4">No credit card required. 14-day free trial.</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-purple-800/50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            <div>
              <h3 className="font-semibold text-white mb-3">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/features" className="hover:text-white">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-3">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/about" className="hover:text-white">About</Link></li>
                <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-3">Resources</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/docs" className="hover:text-white">Documentation</Link></li>
                <li><Link to="/support" className="hover:text-white">Support</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-3">Legal</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/privacy" className="hover:text-white">Privacy</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-gray-500 text-sm mt-8 pt-8 border-t border-purple-800/50">
            <p>&copy; 2025 Thinkora. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}