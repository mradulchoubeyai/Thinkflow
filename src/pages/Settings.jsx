import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  User, 
  Lock, 
  CreditCard, 
  Key, 
  Bell, 
  Shield, 
  LogOut,
  ChevronRight,
  Copy,
  Check,
  Eye,
  EyeOff,
  Save,
  Trash2,
  AlertCircle
} from 'lucide-react'

export default function Settings() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  // Profile state
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  
  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  
  // API Keys state
  const [apiKeys, setApiKeys] = useState([])
  const [newKeyName, setNewKeyName] = useState('')
  const [showNewKey, setShowNewKey] = useState(null)
  const [copied, setCopied] = useState(false)
  
  // Notifications state
  const [notifications, setNotifications] = useState({
    marketing: true,
    security: true,
    updates: false,
    billing: true
  })

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || '')
      setEmail(user.email || '')
    }
    fetchApiKeys()
  }, [user])

  async function fetchApiKeys() {
    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setApiKeys(data)
  }

  async function updateProfile(e) {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    const { error } = await supabase.auth.updateUser({
      data: { full_name: fullName }
    })
    
    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
    }
    setLoading(false)
  }

  async function updatePassword(e) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' })
      return
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' })
      return
    }
    
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    
    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: 'Password updated successfully! Please login again.' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => signOut(), 2000)
    }
    setLoading(false)
  }

  async function generateApiKey() {
    if (!newKeyName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a key name' })
      return
    }
    
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    // Get current user
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    
    if (!currentUser) {
      setMessage({ type: 'error', text: 'You must be logged in' })
      setLoading(false)
      return
    }
    
    const newKey = 'tk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    
    const { data, error } = await supabase
      .from('api_keys')
      .insert([{ 
        name: newKeyName, 
        key: newKey,
        user_id: currentUser.id
      }])
      .select()
      .single()
    
    if (error) {
      console.error('API key error:', error)
      setMessage({ type: 'error', text: error.message })
    } else {
      setShowNewKey(data.key)
      setNewKeyName('')
      fetchApiKeys()
      setMessage({ type: 'success', text: 'API key generated successfully!' })
    }
    setLoading(false)
  }

  async function deleteApiKey(id) {
    if (confirm('Delete this API key? Any apps using it will stop working.')) {
      const { error } = await supabase.from('api_keys').delete().eq('id', id)
      if (!error) {
        fetchApiKeys()
        setMessage({ type: 'success', text: 'API key deleted' })
      }
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Simplified tabs - removed API Keys for non-developers (can be added back)
  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'danger', label: 'Danger Zone', icon: Shield },
  ]

  // Optional: Add API Keys tab for developers
  const showApiTab = true // Set to false to hide API Keys
  if (showApiTab) {
    tabs.splice(2, 0, { id: 'api', label: 'API Keys', icon: Key })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-purple-300 mt-1">Manage your account preferences</p>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className={`mb-4 p-3 rounded-lg ${
          message.type === 'success' ? 'bg-green-900/30 border border-green-700 text-green-300' : 'bg-red-900/30 border border-red-700 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-56 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition group ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:bg-purple-900/30'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="flex-1 text-left text-sm">{tab.label}</span>
              <ChevronRight className={`w-4 h-4 transition ${
                activeTab === tab.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`} />
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Profile Information</h2>
              <form onSubmit={updateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm text-purple-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-purple-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-gray-800/50 border border-purple-700 rounded-lg px-4 py-2 text-gray-400 cursor-not-allowed"
                  />
                  <p className="text-xs text-purple-400 mt-1">Email cannot be changed. Contact support for assistance.</p>
                </div>
                <Button type="submit" disabled={loading} className="bg-purple-600 text-white hover:bg-purple-700">
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </ThemeCard>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
              <form onSubmit={updatePassword} className="space-y-4">
                <div>
                  <label className="block text-sm text-purple-300 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400"
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-purple-300 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-purple-300 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <Button type="submit" disabled={loading} className="bg-purple-600 text-white hover:bg-purple-700">
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </ThemeCard>
          )}

          {/* API Keys Tab */}
          {activeTab === 'api' && (
            <ThemeCard>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-white">API Keys</h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="Key name"
                    className="bg-gray-800 border border-purple-700 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <Button onClick={generateApiKey} disabled={loading} size="sm" className="bg-purple-600 text-white">
                    Generate
                  </Button>
                </div>
              </div>

              {showNewKey && (
                <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg">
                  <p className="text-green-300 text-sm mb-2">Your new API key:</p>
                  <code className="block bg-gray-900 p-2 rounded text-sm font-mono break-all">{showNewKey}</code>
                  <p className="text-yellow-400 text-xs mt-2">⚠️ Copy this key now. It won't be shown again!</p>
                  <button
                    onClick={() => copyToClipboard(showNewKey)}
                    className="mt-2 text-sm text-purple-300 hover:text-purple-200"
                  >
                    {copied ? '✓ Copied!' : '📋 Copy to clipboard'}
                  </button>
                  <Button onClick={() => setShowNewKey(null)} size="sm" className="mt-2 bg-purple-600 text-white">Close</Button>
                </div>
              )}

              <div className="space-y-2">
                {apiKeys.length === 0 ? (
                  <p className="text-center text-purple-300 py-8">No API keys created yet</p>
                ) : (
                  apiKeys.map((key) => (
                    <div key={key.id} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg">
                      <div>
                        <p className="text-white font-medium">{key.name}</p>
                        <p className="text-xs text-purple-400">Created: {new Date(key.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(key.key)}
                          className="p-1 hover:bg-purple-700 rounded transition"
                          title="Copy key"
                        >
                          <Copy className="w-4 h-4 text-purple-400" />
                        </button>
                        <button
                          onClick={() => deleteApiKey(key.id)}
                          className="p-1 hover:bg-red-700 rounded transition"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <p className="text-xs text-purple-400 mt-4">API keys allow external apps to access your account data. Keep them secure.</p>
            </ThemeCard>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Notification Preferences</h2>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30 transition">
                  <div>
                    <span className="text-white">Marketing emails</span>
                    <p className="text-xs text-purple-400">News, features, and product updates</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.marketing}
                    onChange={(e) => setNotifications({...notifications, marketing: e.target.checked})}
                    className="w-5 h-5 rounded border-purple-600 bg-gray-800"
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30 transition">
                  <div>
                    <span className="text-white">Security alerts</span>
                    <p className="text-xs text-purple-400">Login alerts and security notifications</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.security}
                    onChange={(e) => setNotifications({...notifications, security: e.target.checked})}
                    className="w-5 h-5 rounded border-purple-600 bg-gray-800"
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30 transition">
                  <div>
                    <span className="text-white">Product updates</span>
                    <p className="text-xs text-purple-400">New features and improvements</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.updates}
                    onChange={(e) => setNotifications({...notifications, updates: e.target.checked})}
                    className="w-5 h-5 rounded border-purple-600 bg-gray-800"
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30 transition">
                  <div>
                    <span className="text-white">Billing updates</span>
                    <p className="text-xs text-purple-400">Invoices, payments, and subscription changes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.billing}
                    onChange={(e) => setNotifications({...notifications, billing: e.target.checked})}
                    className="w-5 h-5 rounded border-purple-600 bg-gray-800"
                  />
                </label>
              </div>
              <Button className="mt-4 bg-purple-600 text-white hover:bg-purple-700">
                Save Preferences
              </Button>
            </ThemeCard>
          )}

          {/* Danger Zone Tab */}
          {activeTab === 'danger' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Danger Zone
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-red-900/20 rounded-lg border border-red-700">
                  <p className="text-white font-medium mb-2">Delete Account</p>
                  <p className="text-sm text-red-300 mb-3">Permanently delete your account and all data. This action cannot be undone.</p>
                  <Button
                    onClick={() => {
                      if (confirm('Are you absolutely sure? This will delete all your data forever.')) {
                        alert('Account deletion request submitted. Contact support for immediate deletion.')
                      }
                    }}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </Button>
                </div>
                <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-700">
                  <p className="text-white font-medium mb-2">Sign Out</p>
                  <p className="text-sm text-purple-300 mb-3">Sign out from your current session.</p>
                  <Button
                    onClick={signOut}
                    variant="outline"
                    className="border-purple-600 text-purple-300 hover:bg-purple-700"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </ThemeCard>
          )}
        </div>
      </div>
    </div>
  )
}