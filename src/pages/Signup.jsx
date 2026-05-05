import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { tw } from '../theme'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  async function handleSignup(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          full_name: fullName 
        },
        emailRedirectTo: `${window.location.origin}/login`  // After verification, redirect to login
      }
    })

    if (error) {
      setError(error.message)
    } else {
      setSuccess(true)
      // Don't auto-redirect - user needs to verify email first
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800">Create your account</h2>
          <p className="text-gray-600 mt-2">Start your 14-day free trial</p>
        </div>
        
        {success ? (
          <div className="bg-green-50 text-green-800 p-4 rounded-lg text-center border border-green-200">
            <p className="font-semibold">✓ Verification email sent!</p>
            <p className="text-sm mt-2">Please check your inbox and click the confirmation link to activate your account.</p>
            <p className="text-sm mt-2 text-gray-600">After verification, you can <Link to="/login" className="text-green-700 underline">sign in here</Link>.</p>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters</p>
            </div>
            {error && (
              <div className="text-red-500 text-sm bg-red-50 p-2 rounded text-center">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full bg-gray-800 text-white hover:bg-gray-700" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign up'}
            </Button>
          </form>
        )}
        
        {!success && (
          <p className="text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-gray-800 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}