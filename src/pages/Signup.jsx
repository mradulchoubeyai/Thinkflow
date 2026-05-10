// src/pages/Signup.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Eye, EyeOff, Check, X } from 'lucide-react'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  // Password strength checks
  const passwordChecks = {
    length: password.length >= 6,
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  }
  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length

  async function handleSignup(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Validate username
    if (username && !/^[a-z0-9_]+$/.test(username)) {
      setError('Username can only contain lowercase letters, numbers, and underscores')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          full_name: fullName,
          username: username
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

  const getStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500'
    if (passwordStrength <= 2) return 'bg-yellow-500'
    if (passwordStrength <= 3) return 'bg-blue-500'
    return 'bg-green-500'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6 p-8 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 shadow-xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-purple-300 mt-2">Start your free trial — no credit card required</p>
        </div>
        
        {success ? (
          <div className="bg-green-900/30 text-green-300 p-6 rounded-xl text-center border border-green-700 space-y-3">
            <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <p className="font-semibold text-lg">Verification email sent!</p>
            <p className="text-sm">Please check your inbox and click the confirmation link to activate your account.</p>
            <p className="text-sm text-purple-300 pt-2">
              After verification, <Link to="/login" className="text-green-400 underline hover:text-green-300 font-medium">sign in here</Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                required
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-1">
                Username <span className="text-gray-500">(optional)</span>
              </label>
              <div className="flex items-center bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent transition">
                <span className="text-gray-500 text-sm">@</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="username"
                  maxLength={30}
                  className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none ml-1"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Only lowercase letters, numbers, and underscores</p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-11 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength */}
              {password.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition ${
                          passwordStrength >= level ? getStrengthColor() : 'bg-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div className="flex items-center gap-1">
                      {passwordChecks.length ? (
                        <Check className="w-3 h-3 text-green-400" />
                      ) : (
                        <X className="w-3 h-3 text-gray-600" />
                      )}
                      <span className={`text-xs ${passwordChecks.length ? 'text-green-400' : 'text-gray-600'}`}>
                        6+ chars
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasUpper ? (
                        <Check className="w-3 h-3 text-green-400" />
                      ) : (
                        <X className="w-3 h-3 text-gray-600" />
                      )}
                      <span className={`text-xs ${passwordChecks.hasUpper ? 'text-green-400' : 'text-gray-600'}`}>
                        Uppercase
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasNumber ? (
                        <Check className="w-3 h-3 text-green-400" />
                      ) : (
                        <X className="w-3 h-3 text-gray-600" />
                      )}
                      <span className={`text-xs ${passwordChecks.hasNumber ? 'text-green-400' : 'text-gray-600'}`}>
                        Number
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasSpecial ? (
                        <Check className="w-3 h-3 text-green-400" />
                      ) : (
                        <X className="w-3 h-3 text-gray-600" />
                      )}
                      <span className={`text-xs ${passwordChecks.hasSpecial ? 'text-green-400' : 'text-gray-600'}`}>
                        Special char
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-900/30 p-3 rounded-lg border border-red-700 flex items-center gap-2">
                <X className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full bg-purple-600 text-white hover:bg-purple-700 py-2.5 text-base font-semibold" 
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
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