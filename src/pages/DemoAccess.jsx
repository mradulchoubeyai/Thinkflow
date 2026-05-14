// src/pages/DemoAccess.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Copy, Check, ExternalLink } from 'lucide-react'

export default function DemoAccess() {
  const [copiedEntrepreneur, setCopiedEntrepreneur] = useState(false)
  const [copiedStudent, setCopiedStudent] = useState(false)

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">🔐 Thinkflow Demo Access</h1>
          <p className="text-gray-400 mt-2">Private testing credentials — for authorized testers only</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Entrepreneur Demo */}
          <div className="bg-gray-900/50 rounded-2xl p-6 border border-purple-700/50">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🏢</span>
              <h2 className="text-xl font-bold text-purple-400">Entrepreneur</h2>
            </div>
            <div className="space-y-3 text-sm">
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">Email</p>
                <code className="text-white">demo@thinkora.com</code>
              </div>
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">Password</p>
                <code className="text-white">Demo@2024</code>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Link to="/login" className="flex-1">
                <Button size="sm" className="w-full bg-purple-600 text-white">Login <ExternalLink className="w-3 h-3 ml-1" /></Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => copyCredentials('entrepreneur')} className="border-gray-600 text-gray-300">
                {copiedEntrepreneur ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-3">Funnels • Leads • WhatsApp • Email • Courses</p>
          </div>

          {/* Student Demo */}
          <div className="bg-gray-900/50 rounded-2xl p-6 border border-blue-700/50">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎓</span>
              <h2 className="text-xl font-bold text-blue-400">Student</h2>
            </div>
            <div className="space-y-3 text-sm">
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">Email</p>
                <code className="text-white">student@thinkora.com</code>
              </div>
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">Password</p>
                <code className="text-white">Demo@2024</code>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Link to="/login/student" className="flex-1">
                <Button size="sm" className="w-full bg-blue-600 text-white">Login <ExternalLink className="w-3 h-3 ml-1" /></Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => copyCredentials('student')} className="border-gray-600 text-gray-300">
                {copiedStudent ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-3">Courses • Video Player • Progress • Certificates</p>
          </div>
        </div>

        <div className="text-center text-gray-500 text-xs space-y-1">
          <p>⚠️ This is a private testing page. Do not share publicly.</p>
          <p>Demo data resets periodically. Do not enter personal information.</p>
        </div>
      </div>
    </div>
  )
}