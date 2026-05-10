// src/pages/Privacy.jsx
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 text-white py-12">
      <div className="max-w-3xl mx-auto px-4">
        <Link to="/" className="text-purple-400 hover:text-purple-300 text-sm mb-6 inline-block">← Back to Home</Link>
        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="space-y-6 text-gray-300 text-sm leading-relaxed">
          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">1. Information We Collect</h2>
            <p>We collect information you provide directly: name, email address, and account credentials. We also collect usage data including page views, feature usage, and interactions with the Platform.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">2. How We Use Your Information</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>To provide, maintain, and improve the Platform</li>
              <li>To process payments and manage subscriptions</li>
              <li>To send important updates and notifications</li>
              <li>To respond to support requests</li>
            </ul>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">3. Data Security</h2>
            <p>We implement industry-standard security measures including encryption, secure servers, and access controls. All payments are processed through Razorpay's secure infrastructure.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">4. Contact</h2>
            <p>📧 privacy@thinkora.com</p>
          </ThemeCard>
        </div>
      </div>
    </div>
  )
}