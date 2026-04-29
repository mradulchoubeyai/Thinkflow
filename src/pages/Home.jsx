import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { 
  Rocket, 
  Users, 
  MessageCircle, 
  Mail, 
  GraduationCap,
  BarChart3,
  Zap,
  Shield
} from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: Rocket,
      title: 'Funnel Builder',
      description: 'Create high‑converting sales funnels without coding.'
    },
    {
      icon: Users,
      title: 'Lead Management',
      description: 'Capture, tag, and nurture leads with our powerful CRM.'
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp Automation',
      description: 'Send automated messages using templates.'
    },
    {
      icon: () => <span className="text-2xl">📸</span>,
      title: 'Instagram Integration',
      description: 'Connect accounts, send DMs, and manage conversations.'
    },
    {
      icon: Mail,
      title: 'Email Marketing',
      description: 'Create campaigns, use templates, track performance.'
    },
    {
      icon: GraduationCap,
      title: 'Course Platform',
      description: 'Build and sell courses with lessons and progress tracking.'
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'Track funnel performance and lead sources.'
    },
    {
      icon: Zap,
      title: 'Automation Workflows',
      description: 'Automate follow‑ups and lead scoring.'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise‑grade security with Supabase.'
    }
  ]

  const pricing = [
    {
      name: 'Starter',
      price: '₹999',
      period: '/month',
      features: ['Up to 1,000 leads', '5 funnels', 'Email campaigns', 'WhatsApp templates', 'Basic analytics']
    },
    {
      name: 'Professional',
      price: '₹2,499',
      period: '/month',
      features: ['Up to 10,000 leads', 'Unlimited funnels', 'Email + WhatsApp + Instagram', 'Course creation', 'Advanced analytics', 'API access'],
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: ['Unlimited leads', 'White‑label domains', 'Team accounts', 'Priority support', 'Custom integrations']
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800">
      {/* Header with branding */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Thinkora
          </Link>
          <div className="flex gap-4">
            <Link to="/login">
              <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-100">
                Sign In
              </Button>
            </Link>
            <Link to="/signup">
              <Button className="bg-gray-800 text-white hover:bg-gray-700">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          All‑in‑One Marketing & Sales Platform
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-600 max-w-3xl mx-auto">
          Launch funnels, manage leads, automate WhatsApp & Instagram, host courses — all without tech overwhelm.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/signup">
            <Button size="lg" className="bg-gray-800 text-white hover:bg-gray-700">
              Start Free Trial
            </Button>
          </Link>
          <Link to="/login">
            <Button size="lg" variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-100">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      {/* Quote Section */}
      <section className="bg-gray-100 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <blockquote className="text-2xl md:text-3xl font-light text-gray-700 italic leading-relaxed">
            “Marketing is no longer about the stuff that you make, but about the stories you tell — and the speed at which you tell them.”
          </blockquote>
          <p className="mt-4 text-gray-500 text-lg">— Inspired by Seth Godin</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800">Everything You Need to Grow</h2>
            <p className="text-lg text-gray-600 mt-4">Powerful tools, beautifully integrated</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="mb-4">
                  {typeof feature.icon === 'function' ? (
                    feature.icon()
                  ) : (
                    <feature.icon className="w-12 h-12 text-gray-600" />
                  )}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800">Simple, Transparent Pricing</h2>
            <p className="text-lg text-gray-600 mt-4">Choose the plan that fits your business</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan, idx) => (
              <div key={idx} className={`bg-white rounded-xl shadow-sm overflow-hidden border ${plan.popular ? 'border-gray-300 shadow-md' : 'border-gray-200'}`}>
                {plan.popular && (
                  <div className="bg-gray-800 text-white text-center py-1 text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-800">{plan.price}</span>
                    <span className="text-gray-500">{plan.period}</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2 text-gray-600">
                        <span className="text-green-600">✓</span> {feature}
                      </li>
                    ))}
                  </ul>
                  <Link to="/signup">
                    <Button className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                      Get Started
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-800 py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Scale Your Business?</h2>
          <p className="text-xl mb-8 text-gray-300">Join thousands of entrepreneurs who use Thinkora daily.</p>
          <Link to="/signup">
            <Button size="lg" className="bg-white text-gray-800 hover:bg-gray-100">
              Start Your Free Trial
            </Button>
          </Link>
          <p className="mt-4 text-sm text-gray-400">No credit card required. 14‑day free trial.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white font-semibold mb-3">Product</h3>
              <ul className="space-y-2">
                <li><Link to="/features" className="hover:text-white">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link to="/demo" className="hover:text-white">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-3">Company</h3>
              <ul className="space-y-2">
                <li><Link to="/about" className="hover:text-white">About</Link></li>
                <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-3">Resources</h3>
              <ul className="space-y-2">
                <li><Link to="/docs" className="hover:text-white">Documentation</Link></li>
                <li><Link to="/support" className="hover:text-white">Support</Link></li>
                <li><Link to="/api" className="hover:text-white">API</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-3">Legal</h3>
              <ul className="space-y-2">
                <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p>&copy; 2025 Thinkora. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}