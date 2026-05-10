// src/pages/Terms.jsx
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'

export default function Terms() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 text-white py-12">
      <div className="max-w-3xl mx-auto px-4">
        <Link to="/" className="text-purple-400 hover:text-purple-300 text-sm mb-6 inline-block">← Back to Home</Link>
        <h1 className="text-3xl font-bold mb-2">Terms & Conditions</h1>
        <p className="text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div className="space-y-6 text-gray-300 text-sm leading-relaxed">
          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">1. Acceptance of Terms</h2>
            <p>By accessing or using Thinkflow by Thinkora ("the Platform"), you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the Platform.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">2. Services Provided</h2>
            <p>Thinkflow by Thinkora provides an all-in-one marketing automation and online learning platform, including but not limited to: AI-powered funnel building, lead management (CRM), WhatsApp & email marketing, team collaboration, analytics, online course creation, and student learning management.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">3. User Accounts</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>You must provide accurate and complete information when creating an account.</li>
              <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
              <li>You may not share your account with others or use another person's account.</li>
              <li>We reserve the right to suspend or terminate accounts that violate these terms.</li>
            </ul>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">4. Subscription & Payments</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>Paid plans are billed monthly or annually as selected during signup.</li>
              <li>All payments are processed securely through Razorpay.</li>
              <li>You may upgrade or downgrade your plan at any time. Changes take effect at the next billing cycle.</li>
              <li>Refunds are provided at our sole discretion on a case-by-case basis.</li>
              <li>Course creators receive 85% of course revenue; the platform retains 15% as a service fee.</li>
            </ul>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">5. Content & Intellectual Property</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>You retain ownership of all content you create on the Platform (funnels, courses, etc.).</li>
              <li>By publishing content, you grant us a limited license to host and display it.</li>
              <li>You may not upload content that infringes on others' intellectual property rights.</li>
              <li>We may remove content that violates these terms or applicable laws.</li>
            </ul>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">6. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="space-y-2 list-disc pl-5 mt-2">
              <li>Use the Platform for any illegal or unauthorized purpose.</li>
              <li>Send spam or unsolicited messages through our marketing tools.</li>
              <li>Attempt to hack, disrupt, or compromise the Platform's security.</li>
              <li>Resell or redistribute the Platform's services without authorization.</li>
            </ul>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">7. Limitation of Liability</h2>
            <p>Thinkflow by Thinkora is provided "as is" without warranties of any kind. We are not liable for any damages arising from the use or inability to use the Platform, including but not limited to lost profits, data loss, or business interruption.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">8. Privacy</h2>
            <p>Your use of the Platform is also governed by our Privacy Policy. We take data protection seriously and comply with applicable data protection laws.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">9. Termination</h2>
            <p>We reserve the right to suspend or terminate access to the Platform at any time, with or without cause. Upon termination, your right to use the Platform will immediately cease.</p>
          </ThemeCard>

          <ThemeCard className="p-6">
            <h2 className="text-white font-semibold text-lg mb-3">10. Contact Us</h2>
            <p>For questions about these Terms, contact us at:</p>
            <p className="mt-2">📧 support@thinkora.com</p>
          </ThemeCard>
        </div>

        <div className="text-center mt-8 text-gray-500 text-xs">
          <p>&copy; {new Date().getFullYear()} Thinkflow by Thinkora. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}