// src/pages/Settings.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import WhatsAppSettings from '../components/WhatsAppSettings'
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
  AlertCircle,
  History,
  Calendar,
  Download,
  Crown,
  MessageCircle,
  Camera,
  X,
  Upload
} from 'lucide-react'

export default function Settings() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  // Profile state
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  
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
  
  // Billing state
  const [subscription, setSubscription] = useState(null)
  const [invoices, setInvoices] = useState([])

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
      setUsername(user.user_metadata?.username || '')
      setEmail(user.email || '')
      setBio(user.user_metadata?.bio || '')
      setAvatarUrl(user.user_metadata?.avatar_url || '')
    }
    fetchApiKeys()
    fetchBillingData()
  }, [user])

  async function fetchBillingData() {
    const { data: subData } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user?.id)
      .eq('status', 'active')
      .maybeSingle()
    
    if (subData) setSubscription(subData)
    
    const { data: invData } = await supabase
      .from('invoices')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
    
    if (invData) setInvoices(invData)
  }

  async function fetchApiKeys() {
    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setApiKeys(data)
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 2MB' })
      return
    }

    setUploadingAvatar(true)
    setMessage({ type: '', text: '' })

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `avatars/${fileName}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const publicUrl = urlData.publicUrl

      // Update user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      })

      if (updateError) throw updateError

      setAvatarUrl(publicUrl)
      setMessage({ type: 'success', text: 'Profile picture updated!' })
    } catch (err) {
      console.error('Upload error:', err)
      setMessage({ type: 'error', text: 'Failed to upload image' })
    }

    setUploadingAvatar(false)
  }

  async function removeAvatar() {
    try {
      await supabase.auth.updateUser({
        data: { avatar_url: '' }
      })
      setAvatarUrl('')
      setMessage({ type: 'success', text: 'Profile picture removed' })
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to remove image' })
    }
  }

  async function updateProfile(e) {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    // Check username availability
    if (username && username !== user.user_metadata?.username) {
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .neq('id', user.id)
        .single()

      if (existingUser) {
        setMessage({ type: 'error', text: 'Username is already taken' })
        setLoading(false)
        return
      }
    }

    const { error } = await supabase.auth.updateUser({
      data: { 
        full_name: fullName,
        username: username,
        bio: bio
      }
    })

    // Also update profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        display_name: fullName,
        username: username,
        bio: bio,
        updated_at: new Date().toISOString()
      })

    if (error || profileError) {
      setMessage({ type: 'error', text: (error || profileError).message })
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
      setMessage({ type: 'success', text: 'Password updated! Please login again.' })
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
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    
    const newKey = 'tk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    
    const { data, error } = await supabase
      .from('api_keys')
      .insert([{ name: newKeyName, key: newKey, user_id: currentUser.id }])
      .select()
      .single()
    
    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setShowNewKey(data.key)
      setNewKeyName('')
      fetchApiKeys()
    }
    setLoading(false)
  }

  async function deleteApiKey(id) {
    if (confirm('Delete this API key? Any apps using it will stop working.')) {
      await supabase.from('api_keys').delete().eq('id', id)
      fetchApiKeys()
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'long', day: 'numeric'
    })
  }

  const getPlanBadge = (planName) => {
    const colors = {
      free: 'bg-gray-600',
      starter: 'bg-blue-600',
      professional: 'bg-purple-600',
      enterprise: 'bg-amber-600'
    }
    return colors[planName?.toLowerCase()] || 'bg-gray-600'
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'danger', label: 'Danger Zone', icon: Shield },
  ]

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-purple-300 mt-1">Manage your account, integrations, and billing</p>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-900/30 border border-green-700 text-green-300' 
            : 'bg-red-900/30 border border-red-700 text-red-300'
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
          
          {/* ==================== PROFILE TAB ==================== */}
          {activeTab === 'profile' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-6">Profile Information</h2>
              
              {/* Avatar Section */}
              <div className="mb-6 flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-purple-800/50 border-2 border-purple-500 flex items-center justify-center text-2xl text-white overflow-hidden">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span>{fullName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>
                  <label className="absolute -bottom-1 -right-1 bg-purple-600 p-1.5 rounded-full cursor-pointer hover:bg-purple-500 transition">
                    <Camera className="w-3.5 h-3.5 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                      disabled={uploadingAvatar}
                    />
                  </label>
                </div>
                <div>
                  <p className="text-white font-medium">{fullName || 'Your Name'}</p>
                  <p className="text-purple-400 text-sm">{email}</p>
                  {avatarUrl && (
                    <button
                      onClick={removeAvatar}
                      className="text-red-400 text-xs mt-1 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={updateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm text-purple-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-purple-300 mb-1">Username</label>
                  <div className="flex items-center bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 focus-within:ring-2 focus-within:ring-purple-500">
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
                  <p className="text-xs text-gray-500 mt-1">Only letters, numbers, and underscores</p>
                </div>

                <div>
                  <label className="block text-sm text-purple-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-gray-800/50 border border-purple-700 rounded-lg px-4 py-2 text-gray-400 cursor-not-allowed"
                  />
                  <p className="text-xs text-purple-400 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm text-purple-300 mb-1">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    maxLength={160}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">{bio.length}/160 characters</p>
                </div>

                <Button type="submit" disabled={loading} className="bg-purple-600 text-white hover:bg-purple-700">
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </ThemeCard>
          )}

          {/* ==================== SECURITY TAB ==================== */}
          {activeTab === 'security' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
              <form onSubmit={updatePassword} className="space-y-4">
                <div>
                  <label className="block text-sm text-purple-300 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 pr-10"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white"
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

          {/* ==================== WHATSAPP TAB ==================== */}
          {activeTab === 'whatsapp' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-green-400" />
                WhatsApp Integration
              </h2>
              <WhatsAppSettings />
            </ThemeCard>
          )}

          {/* ==================== BILLING TAB ==================== */}
          {activeTab === 'billing' && (
            <div className="space-y-4">
              <ThemeCard>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Crown className="w-5 h-5 text-purple-400" />
                  Current Plan
                </h2>
                {subscription ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPlanBadge(subscription.plan_name)} text-white mb-2`}>
                          {subscription.plan_name?.charAt(0).toUpperCase() + subscription.plan_name?.slice(1)}
                        </span>
                        <p className="text-white text-sm capitalize">{subscription.billing_cycle} billing</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold">₹{subscription.amount}/{subscription.billing_cycle === 'monthly' ? 'mo' : 'yr'}</p>
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full mt-1 bg-green-900/50 text-green-300">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      </div>
                    </div>
                    <Link to="/pricing">
                      <Button className="bg-purple-600 text-white">Upgrade Plan</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-purple-300 mb-3">You are on the Free plan</p>
                    <Link to="/pricing">
                      <Button className="bg-purple-600 text-white">View Plans</Button>
                    </Link>
                  </div>
                )}
              </ThemeCard>

              <ThemeCard>
                <div className="flex items-center gap-2 mb-4">
                  <History className="w-5 h-5 text-purple-400" />
                  <h2 className="text-lg font-semibold text-white">Transaction History</h2>
                </div>
                {invoices.length > 0 ? (
                  <div className="space-y-2">
                    {invoices.map((invoice) => (
                      <div key={invoice.id} className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg">
                        <div>
                          <p className="text-white">{formatDate(invoice.created_at)}</p>
                          <p className="text-xs text-purple-400 capitalize">{invoice.status}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-medium">₹{invoice.amount}</p>
                          {invoice.invoice_url && (
                            <a href={invoice.invoice_url} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                              <Download className="w-3 h-3" /> PDF
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-purple-300 py-6">No transactions yet</p>
                )}
              </ThemeCard>
            </div>
          )}

          {/* ==================== API KEYS TAB ==================== */}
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
                    className="bg-gray-800 border border-purple-700 rounded-lg px-3 py-1 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  <button onClick={() => copyToClipboard(showNewKey)} className="mt-2 text-sm text-purple-300 hover:text-purple-200">
                    {copied ? '✓ Copied!' : '📋 Copy to clipboard'}
                  </button>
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
                        <button onClick={() => copyToClipboard(key.key)} className="p-1.5 hover:bg-purple-700 rounded transition">
                          <Copy className="w-4 h-4 text-purple-400" />
                        </button>
                        <button onClick={() => deleteApiKey(key.id)} className="p-1.5 hover:bg-red-700 rounded transition">
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ThemeCard>
          )}

          {/* ==================== NOTIFICATIONS TAB ==================== */}
          {activeTab === 'notifications' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Notification Preferences</h2>
              <div className="space-y-3">
                {Object.entries(notifications).map(([key, value]) => (
                  <label key={key} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30 transition">
                    <div>
                      <span className="text-white capitalize">{key} updates</span>
                      <p className="text-xs text-purple-400">Receive notifications about {key}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => setNotifications({...notifications, [key]: e.target.checked})}
                      className="w-5 h-5 rounded border-purple-600 bg-gray-800 accent-purple-600"
                    />
                  </label>
                ))}
              </div>
              <Button className="mt-4 bg-purple-600 text-white hover:bg-purple-700">
                <Save className="w-4 h-4 mr-2" />
                Save Preferences
              </Button>
            </ThemeCard>
          )}

          {/* ==================== DANGER ZONE TAB ==================== */}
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
                      if (confirm('Are you ABSOLUTELY sure? This will delete ALL your data permanently.')) {
                        alert('Account deletion submitted. Contact support@thinkora.com for immediate deletion.')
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
                  <Button onClick={signOut} variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-700">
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