import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { tw } from '../theme'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
    } else {
      navigate('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className={`${tw.gradient} min-h-screen flex items-center justify-center`}>
      <div className="max-w-md w-full space-y-8 p-8 rounded-xl border border-purple-800/50 backdrop-blur-sm bg-purple-900/30">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">Sign in to Thinkora</h2>
          <p className="text-gray-300 mt-2">Access your marketing dashboard</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={tw.input + ' w-full mt-1'}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={tw.input + ' w-full mt-1'}
              required
            />
          </div>
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-purple-300 hover:text-purple-200">
              Forgot password?
            </Link>
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <Button type="submit" className={`${tw.btnPrimary} w-full`} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <p className="text-center text-sm text-gray-300">
          Don't have an account?{' '}
          <Link to="/signup" className="text-purple-300 hover:text-purple-200 font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}