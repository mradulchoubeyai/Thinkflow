// src/pages/Settings.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import WhatsAppSettings from '../components/WhatsAppSettings'
import { 
  User, Lock, CreditCard, Key, Bell, Shield, LogOut,
  ChevronRight, Copy, Check, Eye, EyeOff, Save, Trash2,
  AlertCircle, History, Download, Crown, MessageCircle,
  Camera, X, LifeBuoy
} from 'lucide-react'

export default function Settings() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  
  const [apiKeys, setApiKeys] = useState([])
  const [newKeyName, setNewKeyName] = useState('')
  const [showNewKey, setShowNewKey] = useState(null)
  const [copied, setCopied] = useState(false)
  
  const [subscription, setSubscription] = useState(null)
  const [invoices, setInvoices] = useState([])

  const [notifications, setNotifications] = useState({
    marketing: true, security: true, updates: false, billing: true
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
    const { data: subData } = await supabase.from('subscriptions').select('*').eq('user_id', user?.id).eq('status', 'active').maybeSingle()
    if (subData) setSubscription(subData)
    const { data: invData } = await supabase.from('invoices').select('*').eq('user_id', user?.id).order('created_at', { ascending: false })
    if (invData) setInvoices(invData)
  }

  async function fetchApiKeys() {
    const { data } = await supabase.from('api_keys').select('*').order('created_at', { ascending: false })
    if (data) setApiKeys(data)
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setMessage({ type: 'error', text: 'Image must be less than 2MB' }); return }
    setUploadingAvatar(true)
    try {
      const filePath = `avatars/${user.id}-${Date.now()}.${file.name.split('.').pop()}`
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true })
      if (uploadError) throw uploadError
      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath)
      await supabase.auth.updateUser({ data: { avatar_url: urlData.publicUrl } })
      setAvatarUrl(urlData.publicUrl)
      setMessage({ type: 'success', text: 'Profile picture updated!' })
    } catch (err) { setMessage({ type: 'error', text: 'Failed to upload image' }) }
    setUploadingAvatar(false)
  }

  async function removeAvatar() {
    await supabase.auth.updateUser({ data: { avatar_url: '' } })
    setAvatarUrl('')
  }

  async function updateProfile(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName, username, bio } })
    await supabase.from('profiles').upsert({ id: user.id, display_name: fullName, username, bio, updated_at: new Date().toISOString() })
    setMessage(error ? { type: 'error', text: error.message } : { type: 'success', text: 'Profile updated!' })
    setLoading(false)
  }

  async function updatePassword(e) {
    e.preventDefault()
    if (newPassword !== confirmPassword) { setMessage({ type: 'error', text: 'Passwords do not match' }); return }
    if (newPassword.length < 6) { setMessage({ type: 'error', text: 'Min 6 characters' }); return }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) setMessage({ type: 'error', text: error.message })
    else { setMessage({ type: 'success', text: 'Password updated! Logging out...' }); setTimeout(() => signOut(), 2000) }
    setLoading(false)
  }

  async function generateApiKey() {
    if (!newKeyName.trim()) return
    setLoading(true)
    const { data: { user: u } } = await supabase.auth.getUser()
    const newKey = 'tk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    const { data, error } = await supabase.from('api_keys').insert([{ name: newKeyName, key: newKey, user_id: u.id }]).select().single()
    if (!error) { setShowNewKey(data.key); setNewKeyName(''); fetchApiKeys() }
    else setMessage({ type: 'error', text: error.message })
    setLoading(false)
  }

  async function deleteApiKey(id) {
    if (confirm('Delete this API key?')) { await supabase.from('api_keys').delete().eq('id', id); fetchApiKeys() }
  }

  function copyToClipboard(text) { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'
  const getPlanBadge = (p) => ({ free: 'bg-gray-600', starter: 'bg-blue-600', professional: 'bg-purple-600', enterprise: 'bg-amber-600' }[p?.toLowerCase()] || 'bg-gray-600')

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Support', icon: LifeBuoy },
    { id: 'danger', label: 'Danger Zone', icon: Shield },
  ]

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6"><h1 className="text-2xl font-bold text-white">Settings</h1><p className="text-purple-300 mt-1">Manage your account, integrations, and billing</p></div>
      {message.text && <div className={`mb-4 p-3 rounded-lg ${message.type === 'success' ? 'bg-green-900/30 border border-green-700 text-green-300' : 'bg-red-900/30 border border-red-700 text-red-300'}`}>{message.text}</div>}

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-56 space-y-1">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition group ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'text-purple-300 hover:bg-purple-900/30'}`}>
              <tab.icon className="w-4 h-4" /><span className="flex-1 text-left text-sm">{tab.label}</span><ChevronRight className={`w-4 h-4 transition ${activeTab === tab.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
            </button>
          ))}
        </div>

        <div className="flex-1">
          {activeTab === 'profile' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-6">Profile Information</h2>
              <div className="mb-6 flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-purple-800/50 border-2 border-purple-500 flex items-center justify-center text-2xl text-white overflow-hidden">
                    {avatarUrl ? <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" /> : <span>{fullName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}</span>}
                  </div>
                  <label className="absolute -bottom-1 -right-1 bg-purple-600 p-1.5 rounded-full cursor-pointer hover:bg-purple-500 transition"><Camera className="w-3.5 h-3.5 text-white" /><input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" /></label>
                </div>
                <div><p className="text-white font-medium">{fullName || 'Your Name'}</p><p className="text-purple-400 text-sm">{email}</p>{avatarUrl && <button onClick={removeAvatar} className="text-red-400 text-xs mt-1 hover:underline">Remove</button>}</div>
              </div>
              <form onSubmit={updateProfile} className="space-y-4">
                <div><label className="block text-sm text-purple-300 mb-1">Full Name</label><input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="block text-sm text-purple-300 mb-1">Username</label><div className="flex items-center bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 focus-within:ring-2 focus-within:ring-purple-500"><span className="text-gray-500 text-sm">@</span><input type="text" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} maxLength={30} className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none ml-1" /></div></div>
                <div><label className="block text-sm text-purple-300 mb-1">Email</label><input type="email" value={email} disabled className="w-full bg-gray-800/50 border border-purple-700 rounded-lg px-4 py-2 text-gray-400 cursor-not-allowed" /></div>
                <div><label className="block text-sm text-purple-300 mb-1">Bio</label><textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={160} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" /><p className="text-xs text-gray-500 mt-1">{bio.length}/160</p></div>
                <Button type="submit" disabled={loading} className="bg-purple-600 text-white hover:bg-purple-700"><Save className="w-4 h-4 mr-2" />Save Changes</Button>
              </form>
            </ThemeCard>
          )}

          {activeTab === 'security' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
              <form onSubmit={updatePassword} className="space-y-4">
                <div><label className="block text-sm text-purple-300 mb-1">New Password</label><div className="relative"><input type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" required minLength={6} /><button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white">{showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
                <div><label className="block text-sm text-purple-300 mb-1">Confirm Password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" required /></div>
                <Button type="submit" disabled={loading} className="bg-purple-600 text-white hover:bg-purple-700"><Save className="w-4 h-4 mr-2" />Update Password</Button>
              </form>
            </ThemeCard>
          )}

          {activeTab === 'whatsapp' && (
            <ThemeCard><h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-green-400" />WhatsApp Integration</h2><WhatsAppSettings /></ThemeCard>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-4">
              <ThemeCard>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Crown className="w-5 h-5 text-purple-400" />Current Plan</h2>
                {subscription ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div><span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPlanBadge(subscription.plan_name)} text-white mb-2`}>{subscription.plan_name?.charAt(0).toUpperCase() + subscription.plan_name?.slice(1)}</span><p className="text-white text-sm capitalize">{subscription.billing_cycle} billing</p></div>
                      <div className="text-right"><p className="text-white font-bold">₹{subscription.amount}/{subscription.billing_cycle === 'monthly' ? 'mo' : 'yr'}</p><span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full mt-1 bg-green-900/50 text-green-300"><Check className="w-3 h-3" />Active</span></div>
                    </div>
                    <Link to="/pricing"><Button className="bg-purple-600 text-white">Upgrade Plan</Button></Link>
                  </div>
                ) : <div className="text-center py-4"><p className="text-purple-300 mb-3">Free plan</p><Link to="/pricing"><Button className="bg-purple-600 text-white">View Plans</Button></Link></div>}
              </ThemeCard>
              <ThemeCard>
                <div className="flex items-center gap-2 mb-4"><History className="w-5 h-5 text-purple-400" /><h2 className="text-lg font-semibold text-white">Transaction History</h2></div>
                {invoices.length > 0 ? <div className="space-y-2">{invoices.map(inv => <div key={inv.id} className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg"><div><p className="text-white">{formatDate(inv.created_at)}</p><p className="text-xs text-purple-400 capitalize">{inv.status}</p></div><div className="text-right"><p className="text-white font-medium">₹{inv.amount}</p></div></div>)}</div> : <p className="text-center text-purple-300 py-6">No transactions yet</p>}
              </ThemeCard>
            </div>
          )}

          {activeTab === 'api' && (
            <ThemeCard>
              <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-semibold text-white">API Keys</h2><div className="flex gap-2"><input type="text" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="Key name" className="bg-gray-800 border border-purple-700 rounded-lg px-3 py-1 text-sm text-white" /><Button onClick={generateApiKey} size="sm" className="bg-purple-600 text-white">Generate</Button></div></div>
              {showNewKey && <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg"><p className="text-green-300 text-sm mb-2">New API key:</p><code className="block bg-gray-900 p-2 rounded text-sm font-mono break-all">{showNewKey}</code><p className="text-yellow-400 text-xs mt-2">⚠️ Copy now. Won't be shown again!</p></div>}
              <div className="space-y-2">{apiKeys.length === 0 ? <p className="text-center text-purple-300 py-8">No API keys</p> : apiKeys.map(key => <div key={key.id} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg"><div><p className="text-white font-medium">{key.name}</p><p className="text-xs text-purple-400">{new Date(key.created_at).toLocaleDateString()}</p></div><div className="flex gap-2"><button onClick={() => copyToClipboard(key.key)} className="p-1.5 hover:bg-purple-700 rounded"><Copy className="w-4 h-4 text-purple-400" /></button><button onClick={() => deleteApiKey(key.id)} className="p-1.5 hover:bg-red-700 rounded"><Trash2 className="w-4 h-4 text-red-400" /></button></div></div>)}</div>
            </ThemeCard>
          )}

          {activeTab === 'notifications' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-white mb-4">Notification Preferences</h2>
              <div className="space-y-3">{Object.entries(notifications).map(([key, value]) => <label key={key} className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-900/30"><div><span className="text-white capitalize">{key}</span></div><input type="checkbox" checked={value} onChange={(e) => setNotifications({...notifications, [key]: e.target.checked})} className="w-5 h-5 accent-purple-600" /></label>)}</div>
              <Button className="mt-4 bg-purple-600 text-white hover:bg-purple-700"><Save className="w-4 h-4 mr-2" />Save</Button>
            </ThemeCard>
          )}

          {activeTab === 'support' && (
            <ThemeCard>
              <div className="text-center py-8">
                <LifeBuoy className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Need Help?</h2>
                <p className="text-gray-400 mb-6">Create a support ticket and we'll get back to you within 24 hours.</p>
                <Link to="/support"><Button className="bg-purple-600 hover:bg-purple-700 text-white"><LifeBuoy className="w-4 h-4 mr-2" />Open Support Center</Button></Link>
              </div>
            </ThemeCard>
          )}

          {activeTab === 'danger' && (
            <ThemeCard>
              <h2 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2"><AlertCircle className="w-5 h-5" />Danger Zone</h2>
              <div className="space-y-4">
                <div className="p-4 bg-red-900/20 rounded-lg border border-red-700"><p className="text-white font-medium mb-2">Delete Account</p><p className="text-sm text-red-300 mb-3">Permanently delete your account and all data.</p><Button onClick={() => { if (confirm('Delete everything?')) alert('Contact support@thinkora.com') }} className="bg-red-600 text-white hover:bg-red-700"><Trash2 className="w-4 h-4 mr-2" />Delete Account</Button></div>
                <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-700"><p className="text-white font-medium mb-2">Sign Out</p><Button onClick={signOut} variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-700"><LogOut className="w-4 h-4 mr-2" />Sign Out</Button></div>
              </div>
            </ThemeCard>
          )}
        </div>
      </div>
    </div>
  )
}