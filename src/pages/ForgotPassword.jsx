import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleReset(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage('Check your email for the password reset link')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center">
      <div className="max-w-md w-full bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-8 shadow-xl">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Reset Password</h1>
          <p className="text-purple-300 text-sm mt-2">Enter your email to receive a reset link</p>
        </div>

        {message ? (
          <div className="bg-green-900/30 text-green-300 p-4 rounded-lg border border-green-700 text-center">
            <p>{message}</p>
            <Link to="/login" className="text-green-400 underline mt-2 inline-block hover:text-green-300">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            {error && (
              <div className="text-red-400 text-sm bg-red-900/30 p-2 rounded text-center border border-red-700">
                {error}
              </div>
            )}
            <Button type="submit" disabled={loading} className="w-full bg-purple-600 text-white hover:bg-purple-700">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}

        <p className="mt-4 text-center text-sm text-purple-300">
          <Link to="/login" className="text-purple-400 hover:text-purple-300 underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  )
}