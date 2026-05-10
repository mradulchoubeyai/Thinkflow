// src/pages/Signup.jsx
import { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Eye, EyeOff, Check, X, Briefcase, GraduationCap, ChevronLeft } from 'lucide-react'

export default function Signup() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const role = searchParams.get('role') || 'entrepreneur'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const isStudent = role === 'student'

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
          username: username,
          role: role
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

  const accentColor = isStudent ? 'emerald' : 'purple'
  const bgGradient = isStudent 
    ? 'from-emerald-950 via-slate-900 to-teal-900'
    : 'from-purple-950 via-slate-900 to-purple-900'

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} flex items-center justify-center p-4`}>
      <div className="max-w-md w-full space-y-6 p-8 bg-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-xl">
        
        {/* Back button */}
        <button
          onClick={() => navigate('/welcome')}
          className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {/* Role Badge */}
        <div className="flex justify-center">
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium ${
            isStudent 
              ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-700/50' 
              : 'bg-purple-900/50 text-purple-300 border border-purple-700/50'
          }`}>
            {isStudent ? (
              <><GraduationCap className="w-4 h-4" /> Student Account</>
            ) : (
              <><Briefcase className="w-4 h-4" /> Entrepreneur Account</>
            )}
          </span>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            {isStudent ? 'Start Learning' : 'Create your account'}
          </h2>
          <p className="text-gray-400 mt-2">
            {isStudent 
              ? 'Join as a student and access premium courses' 
              : 'Start your free trial — no credit card required'}
          </p>
        </div>
        
        {success ? (
          <div className={`p-6 rounded-xl text-center border space-y-3 ${
            isStudent 
              ? 'bg-emerald-900/30 text-emerald-300 border-emerald-700' 
              : 'bg-green-900/30 text-green-300 border-green-700'
          }`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
              isStudent ? 'bg-emerald-600/20' : 'bg-green-600/20'
            }`}>
              <Check className={`w-8 h-8 ${isStudent ? 'text-emerald-400' : 'text-green-400'}`} />
            </div>
            <p className="font-semibold text-lg">Verification email sent!</p>
            <p className="text-sm">Please check your inbox and click the confirmation link to activate your account.</p>
            <p className="text-sm text-gray-400 pt-2">
              After verification, <Link to="/login" className={`underline hover:opacity-80 font-medium ${isStudent ? 'text-emerald-400' : 'text-green-400'}`}>sign in here</Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition ${
                  isStudent ? 'focus:ring-emerald-500 focus:border-emerald-500' : 'focus:ring-purple-500 focus:border-purple-500'
                }`}
                required
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Username <span className="text-gray-500">(optional)</span>
              </label>
              <div className={`flex items-center bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 focus-within:ring-2 transition ${
                isStudent ? 'focus-within:ring-emerald-500 focus-within:border-emerald-500' : 'focus-within:ring-purple-500 focus-within:border-purple-500'
              }`}>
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
              <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition ${
                  isStudent ? 'focus:ring-emerald-500 focus:border-emerald-500' : 'focus:ring-purple-500 focus:border-purple-500'
                }`}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-11 text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition ${
                    isStudent ? 'focus:ring-emerald-500 focus:border-emerald-500' : 'focus:ring-purple-500 focus:border-purple-500'
                  }`}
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
                      {passwordChecks.length ? <Check className="w-3 h-3 text-green-400" /> : <X className="w-3 h-3 text-gray-600" />}
                      <span className={`text-xs ${passwordChecks.length ? 'text-green-400' : 'text-gray-600'}`}>6+ chars</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasUpper ? <Check className="w-3 h-3 text-green-400" /> : <X className="w-3 h-3 text-gray-600" />}
                      <span className={`text-xs ${passwordChecks.hasUpper ? 'text-green-400' : 'text-gray-600'}`}>Uppercase</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasNumber ? <Check className="w-3 h-3 text-green-400" /> : <X className="w-3 h-3 text-gray-600" />}
                      <span className={`text-xs ${passwordChecks.hasNumber ? 'text-green-400' : 'text-gray-600'}`}>Number</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {passwordChecks.hasSpecial ? <Check className="w-3 h-3 text-green-400" /> : <X className="w-3 h-3 text-gray-600" />}
                      <span className={`text-xs ${passwordChecks.hasSpecial ? 'text-green-400' : 'text-gray-600'}`}>Special char</span>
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
              className={`w-full py-2.5 text-base font-semibold text-white transition ${
                isStudent 
                  ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500' 
                  : 'bg-purple-600 hover:bg-purple-700 focus:ring-purple-500'
              }`}
              disabled={loading}
            >
              {loading ? 'Creating account...' : isStudent ? 'Start Learning Free' : 'Create Free Account'}
            </Button>
          </form>
        )}
        
        {!success && (
          <p className="text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className={`underline hover:opacity-80 font-medium ${isStudent ? 'text-emerald-400' : 'text-purple-400'}`}>
              Sign in
            </Link>
          </p>
        )}

        {/* Switch role */}
        {!success && (
          <div className="text-center pt-2 border-t border-gray-800">
            <p className="text-xs text-gray-500 mb-2">
              {isStudent ? 'Looking to grow your business?' : 'Want to learn new skills?'}
            </p>
            <Link
              to={`/signup?role=${isStudent ? 'entrepreneur' : 'student'}`}
              className={`text-sm underline hover:opacity-80 font-medium ${isStudent ? 'text-purple-400' : 'text-emerald-400'}`}
            >
              {isStudent ? 'Create an Entrepreneur account →' : 'Create a Student account →'}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}