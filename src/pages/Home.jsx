// src/pages/Home.jsx - Dual Interface Landing Page
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { 
  Briefcase, GraduationCap, ArrowRight, Sparkles,
  Users, BarChart3, MessageCircle, BookOpen, Play,
  Trophy, Clock, Zap, Shield, Globe, LifeBuoy, Copy, Check
} from 'lucide-react'

export default function Home() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('entrepreneur')
  const [copiedEntrepreneur, setCopiedEntrepreneur] = useState(false)
  const [copiedStudent, setCopiedStudent] = useState(false)

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId)
    if (element) element.scrollIntoView({ behavior: 'smooth' })
  }

  function copyCredentials(type) {
    if (type === 'entrepreneur') {
      navigator.clipboard.writeText('Email: demo@thinkora.com\nPassword: Demo@2024')
      setCopiedEntrepreneur(true)
      setTimeout(() => setCopiedEntrepreneur(false), 2000)
    } else {
      navigator.clipboard.writeText('Email: student@thinkora.com\nPassword: Demo@2024')
      setCopiedStudent(true)
      setTimeout(() => setCopiedStudent(false), 2000)
    }
  }

  const entrepreneurFeatures = [
    { icon: Sparkles, title: 'AI Funnel Builder', description: 'Generate complete landing pages from a single description. 10+ design styles, zero coding.' },
    { icon: Users, title: 'Smart CRM', description: 'Track leads, manage contacts, and automate follow-ups with lead scoring.' },
    { icon: MessageCircle, title: 'WhatsApp Marketing', description: 'Bulk messaging, AI-written templates, and click-to-chat integration.' },
    { icon: BarChart3, title: 'Analytics Dashboard', description: 'Real-time insights on leads, conversions, and funnel performance.' },
    { icon: Shield, title: 'Team Collaboration', description: 'Invite team members with role-based permissions.' },
    { icon: Globe, title: 'Custom Domains', description: 'Connect your own domain and go live instantly.' },
  ]

  const studentFeatures = [
    { icon: BookOpen, title: 'Premium Courses', description: 'Expert-led video courses on business, tech, design, and more.' },
    { icon: Play, title: 'Learn at Your Pace', description: 'Self-paced learning with lifetime access to all enrolled courses.' },
    { icon: Trophy, title: 'Certificates', description: 'Earn verified certificates upon course completion.' },
    { icon: Clock, title: 'Resume Anywhere', description: 'Pick up right where you left off across any device.' },
    { icon: Zap, title: 'Interactive Lessons', description: 'Video lessons, quizzes, and hands-on projects.' },
    { icon: Users, title: 'Community', description: 'Connect with fellow learners and instructors.' },
  ]

  const features = activeTab === 'entrepreneur' ? entrepreneurFeatures : studentFeatures

  const entrepreneurPricing = [
    { name: 'Free', price: '₹0', period: '/month', features: ['100 leads', '1 funnel', '50 email credits/month', 'Basic support'] },
    { name: 'Starter', price: '₹199', period: '/month', features: ['500 leads', '5 funnels', '250 email credits/month', 'WhatsApp automation', 'Basic support'] },
    { name: 'Professional', price: '₹699', period: '/month', features: ['2,000 leads', '50 funnels', '1,000 email credits/month', 'WhatsApp automation', 'AI generation', 'Priority support', 'Course creation'], popular: true },
    { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited leads', 'Unlimited funnels', 'White-label', 'Dedicated support', 'Custom integrations'] }
  ]

  const studentPricing = [
    { name: 'Free', price: '₹0', period: '/month', features: ['Browse courses', '1 free course', 'Community access'], popular: false },
    { name: 'Learner', price: '₹299', period: '/month', features: ['Unlimited courses', 'Certificates', 'Offline downloads', 'Priority support'], popular: true },
    { name: 'Pro Learner', price: '₹599', period: '/month', features: ['Everything in Learner', 'Live workshops', '1-on-1 mentoring', 'Early access to new courses'], popular: false },
  ]

  const pricing = activeTab === 'entrepreneur' ? entrepreneurPricing : studentPricing

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 text-white">
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-white tracking-tight">
          Thinkflow<span className="text-purple-400 text-sm font-normal ml-1.5">by Thinkora</span>
        </Link>
        <div className="hidden md:flex items-center space-x-6">
          <button onClick={() => scrollToSection('role-select')} className="text-gray-300 hover:text-white transition text-sm font-medium">Get Started</button>
          <button onClick={() => scrollToSection('features')} className="text-gray-300 hover:text-white transition text-sm font-medium">Features</button>
          <button onClick={() => scrollToSection('pricing')} className="text-gray-300 hover:text-white transition text-sm font-medium">Pricing</button>
          <Link to="/support" className="text-gray-300 hover:text-white transition text-sm font-medium">Support</Link>
          <div className="w-px h-5 bg-gray-600" />
          <Link to="/login" className="text-gray-300 hover:text-white transition text-sm font-medium">Log In</Link>
          <Link to="/signup"><Button className="bg-white text-purple-900 hover:bg-gray-100 px-5 py-2 rounded-lg text-sm font-medium">Sign Up</Button></Link>
        </div>
      </nav>

      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-16 pb-12 md:pt-24 md:pb-16">
        <h1 className="max-w-5xl mx-auto text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight">
          All the strategy, automation, and creative firepower you've ever wished for —
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-blue-300"> gathered in one place.</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mt-6 max-w-2xl mx-auto">Thinkflow by Thinkora — One platform. Two powerful ways to grow.</p>
      </div>

      {/* DEMO ACCESS CARDS */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <div className="bg-gradient-to-r from-purple-900/40 to-violet-900/40 rounded-2xl border border-purple-700/50 p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">🔑 Try the Demo</h2>
          <p className="text-gray-300 mb-6 text-sm">Use these credentials to explore Thinkflow instantly — no signup needed</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg mx-auto">
            {/* Entrepreneur Demo */}
            <div className="bg-gray-900/50 rounded-xl p-5 border border-purple-700/50 text-left">
              <p className="text-purple-400 font-semibold text-sm mb-3">🏢 Entrepreneur Demo</p>
              <div className="space-y-1.5 text-sm text-gray-300 mb-3">
                <p>Email: <code className="text-white bg-gray-800 px-2 py-0.5 rounded">demo@thinkora.com</code></p>
                <p>Password: <code className="text-white bg-gray-800 px-2 py-0.5 rounded">Demo@2024</code></p>
              </div>
              <div className="flex gap-2">
                <Link to="/login" className="flex-1">
                  <Button size="sm" className="w-full bg-purple-600 text-white">Login</Button>
                </Link>
                <Button size="sm" variant="outline" onClick={() => copyCredentials('entrepreneur')} className="border-gray-600 text-gray-300">
                  {copiedEntrepreneur ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Student Demo */}
            <div className="bg-gray-900/50 rounded-xl p-5 border border-blue-700/50 text-left">
              <p className="text-blue-400 font-semibold text-sm mb-3">🎓 Student Demo</p>
              <div className="space-y-1.5 text-sm text-gray-300 mb-3">
                <p>Email: <code className="text-white bg-gray-800 px-2 py-0.5 rounded">student@thinkora.com</code></p>
                <p>Password: <code className="text-white bg-gray-800 px-2 py-0.5 rounded">Demo@2024</code></p>
              </div>
              <div className="flex gap-2">
                <Link to="/login/student" className="flex-1">
                  <Button size="sm" className="w-full bg-blue-600 text-white">Login</Button>
                </Link>
                <Button size="sm" variant="outline" onClick={() => copyCredentials('student')} className="border-gray-600 text-gray-300">
                  {copiedStudent ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
          
          <p className="text-gray-500 text-xs mt-4">Demo accounts are pre-loaded with sample data. Do not enter personal information.</p>
        </div>
      </div>

      <div id="role-select" className="relative z-10 max-w-4xl mx-auto px-6 pb-16 scroll-mt-20">
        <div className="text-center mb-8"><h2 className="text-2xl md:text-3xl font-bold text-white">Choose Your Path</h2><p className="text-gray-400 mt-2">Select how you want to use Thinkflow</p></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div onClick={() => { setActiveTab('entrepreneur'); navigate('/signup?role=entrepreneur') }} className="group relative overflow-hidden rounded-2xl border border-purple-700/50 bg-gradient-to-br from-purple-900/60 to-violet-900/60 backdrop-blur-sm p-8 hover:border-purple-500 hover:scale-[1.02] transition-all cursor-pointer">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-500/20 transition" />
            <div className="relative z-10"><div className="w-16 h-16 rounded-2xl bg-purple-600/30 flex items-center justify-center mb-6"><Briefcase className="w-8 h-8 text-purple-300" /></div><h2 className="text-2xl font-bold text-white mb-2">I'm an Entrepreneur</h2><p className="text-purple-300 text-sm mb-6">Grow your business with marketing & automation tools</p><ul className="space-y-2 mb-8"><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-purple-400">✓</span> AI Funnel Builder</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-purple-400">✓</span> Lead Management CRM</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-purple-400">✓</span> WhatsApp & Email Marketing</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-purple-400">✓</span> Team Collaboration</li></ul><span className="inline-flex items-center gap-2 text-purple-400 group-hover:text-purple-300 font-medium">Get Started <ArrowRight className="w-4 h-4" /></span></div>
          </div>
          <div onClick={() => { setActiveTab('student'); navigate('/signup?role=student') }} className="group relative overflow-hidden rounded-2xl border border-blue-700/50 bg-gradient-to-br from-blue-900/60 to-indigo-900/60 backdrop-blur-sm p-8 hover:border-blue-500 hover:scale-[1.02] transition-all cursor-pointer">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/20 transition" />
            <div className="relative z-10"><div className="w-16 h-16 rounded-2xl bg-blue-600/30 flex items-center justify-center mb-6"><GraduationCap className="w-8 h-8 text-blue-300" /></div><h2 className="text-2xl font-bold text-white mb-2">I'm a Student</h2><p className="text-blue-300 text-sm mb-6">Learn new skills from expert-led video courses</p><ul className="space-y-2 mb-8"><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-blue-400">✓</span> Premium Video Courses</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-blue-400">✓</span> Learn at Your Own Pace</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-blue-400">✓</span> Certificates on Completion</li><li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-blue-400">✓</span> Lifetime Access</li></ul><span className="inline-flex items-center gap-2 text-blue-400 group-hover:text-blue-300 font-medium">Start Learning <ArrowRight className="w-4 h-4" /></span></div>
          </div>
        </div>
      </div>

      <div id="features" className="relative z-10 py-16 scroll-mt-20 bg-black/20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="text-center mb-10"><h2 className="text-3xl md:text-4xl font-bold text-white">{activeTab === 'entrepreneur' ? 'Everything You Need to Grow Your Business' : 'Everything You Need to Learn & Grow'}</h2><p className="text-gray-300 mt-4 max-w-2xl mx-auto">{activeTab === 'entrepreneur' ? 'Powerful marketing tools, beautifully integrated' : 'Premium courses taught by industry experts'}</p></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{features.map((feature, idx) => (<div key={idx} className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6 hover:bg-purple-900/40 transition group"><feature.icon className={`w-10 h-10 mb-4 ${activeTab === 'entrepreneur' ? 'text-purple-400' : 'text-blue-400'}`} /><h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3><p className="text-gray-300 text-sm">{feature.description}</p></div>))}</div></div></div>

      <div id="about" className="relative z-10 py-16 scroll-mt-20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"><h2 className="text-3xl md:text-4xl font-bold text-white">About Thinkflow</h2><p className="text-gray-300 mt-4 max-w-3xl mx-auto leading-relaxed">Thinkflow by Thinkora was built for both sides of the growth equation. Entrepreneurs get AI-powered marketing tools to scale their business. Students get premium video courses to level up their skills. One platform, two powerful paths.</p></div></div>

      <div className="relative z-10 bg-purple-950/30 py-10"><div className="max-w-4xl mx-auto px-4 text-center"><blockquote className="text-xl md:text-2xl text-gray-300 italic max-w-3xl mx-auto">"Marketing is no longer about the stuff that you make, but about the stories you tell — and the speed at which you tell them."</blockquote><p className="text-gray-400 mt-4">— Seth Godin</p></div></div>

      <div id="pricing" className="relative z-10 py-16 scroll-mt-20 bg-black/20"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="text-center mb-10"><h2 className="text-3xl md:text-4xl font-bold text-white">Simple, Transparent Pricing</h2><p className="text-gray-300 mt-4">Choose the plan that fits your needs</p></div><div className={`grid grid-cols-1 ${pricing.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-6 max-w-5xl mx-auto`}>{pricing.map((plan, idx) => (<div key={idx} className={`bg-purple-900/30 backdrop-blur-sm rounded-xl border ${plan.popular ? 'border-purple-500 ring-2 ring-purple-500/50' : 'border-purple-800/50'} p-6 relative`}>{plan.popular && <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white text-xs px-3 py-1 rounded-full font-medium">Most Popular</div>}<h3 className="text-2xl font-bold text-white">{plan.name}</h3><div className="mt-4 mb-4"><span className="text-3xl font-bold text-white">{plan.price}</span><span className="text-gray-400">{plan.period}</span></div><ul className="space-y-2 mb-6">{plan.features.map((feature, fIdx) => <li key={fIdx} className="flex items-center gap-2 text-gray-300 text-sm"><span className={activeTab === 'entrepreneur' ? 'text-purple-400' : 'text-blue-400'}>✓</span> {feature}</li>)}</ul><Link to={`/signup?role=${activeTab}`}><Button className={`w-full ${plan.popular ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-800/50 hover:bg-purple-800'} text-white`}>{plan.name === 'Free' ? 'Start Free' : plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}</Button></Link></div>))}</div></div></div>

      <div className="relative z-10 py-14"><div className="max-w-4xl mx-auto text-center px-4"><h2 className="text-2xl md:text-3xl font-bold text-white mb-4">{activeTab === 'entrepreneur' ? 'Ready to Scale Your Business?' : 'Ready to Start Learning?'}</h2><p className="text-gray-300 mb-6">Join thousands who use Thinkflow every day</p><Link to={`/signup?role=${activeTab}`}><Button className="bg-white text-purple-900 hover:bg-gray-100 px-8 py-3 rounded-xl text-base font-semibold">{activeTab === 'entrepreneur' ? 'Start Your Free Trial' : 'Start Learning Free'}</Button></Link><p className="text-gray-400 text-sm mt-4">No credit card required.</p></div></div>

      <footer className="relative z-10 border-t border-purple-800/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">&copy; 2025 Thinkflow by Thinkora. All rights reserved.</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <Link to="/support" className="hover:text-white"><LifeBuoy className="w-4 h-4 inline mr-1" />Support</Link>
              <Link to="/privacy" className="hover:text-white">Privacy</Link>
              <Link to="/terms" className="hover:text-white">Terms</Link>
              <Link to="/login" className="hover:text-white">Log In</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}