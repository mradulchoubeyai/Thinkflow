// src/components/EmailVerificationBanner.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Mail, RefreshCw, X, CheckCircle, AlertCircle } from 'lucide-react'

export default function EmailVerificationBanner() {
  const { user } = useAuth()
  const [show, setShow] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (user) {
      checkVerification()
    }
  }, [user])

  async function checkVerification() {
    // Get fresh user data
    const { data: { user: freshUser } } = await supabase.auth.getUser()
    
    if (freshUser && !freshUser.email_confirmed_at) {
      // Email not verified
      const bannerDismissed = sessionStorage.getItem('verification_banner_dismissed')
      if (!bannerDismissed) {
        setShow(true)
      }
    }
  }

  async function resendVerification() {
    setSending(true)
    
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email,
    })

    if (error) {
      console.error('Resend error:', error)
      alert('Failed to resend: ' + error.message)
    } else {
      setSent(true)
      setTimeout(() => setSent(false), 5000)
    }
    
    setSending(false)
  }

  function dismiss() {
    setShow(false)
    setDismissed(true)
    sessionStorage.setItem('verification_banner_dismissed', 'true')
  }

  if (!show) return null

  return (
    <div className="bg-amber-900/20 border-b border-amber-700/50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {sent ? (
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
            )}
            <div className="text-sm">
              {sent ? (
                <p className="text-green-300 font-medium">Verification email sent! Check your inbox.</p>
              ) : (
                <>
                  <p className="text-amber-300 font-medium">Verify your email address</p>
                  <p className="text-amber-400/70 text-xs mt-0.5">
                    We sent a verification link to <strong>{user?.email}</strong>. 
                    Verify to unlock all features and secure your account.
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {!sent && (
              <button
                onClick={resendVerification}
                disabled={sending}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600/20 border border-amber-600/50 text-amber-300 rounded-lg text-sm hover:bg-amber-600/30 transition disabled:opacity-50"
              >
                {sending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Mail className="w-3.5 h-3.5" />
                )}
                {sending ? 'Sending...' : 'Resend'}
              </button>
            )}
            <button
              onClick={dismiss}
              className="p-1.5 text-amber-400/50 hover:text-amber-300 rounded-lg hover:bg-amber-900/30 transition"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}