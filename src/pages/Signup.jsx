import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'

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
        emailRedirectTo: `${window.location.origin}/login`
      }
    })

    if (error) {
      setError(error.message)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 p-8 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 shadow-xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-purple-300 mt-2">Start your 14-day free trial</p>
        </div>
        
        {success ? (
          <div className="bg-green-900/30 text-green-300 p-4 rounded-lg text-center border border-green-700">
            <p className="font-semibold">✓ Verification email sent!</p>
            <p className="text-sm mt-2">Please check your inbox and click the confirmation link to activate your account.</p>
            <p className="text-sm mt-2 text-purple-300">After verification, you can <Link to="/login" className="text-green-400 underline hover:text-green-300">sign in here</Link>.</p>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-purple-300">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-300">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <p className="text-xs text-purple-400 mt-1">Password must be at least 6 characters</p>
            </div>
            {error && (
              <div className="text-red-400 text-sm bg-red-900/30 p-2 rounded text-center border border-red-700">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full bg-purple-600 text-white hover:bg-purple-700" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign up'}
            </Button>
          </form>
        )}
        
        {!success && (
          <p className="text-center text-sm text-purple-300">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 underline font-medium">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}