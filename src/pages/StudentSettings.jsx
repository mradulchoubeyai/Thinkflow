// src/pages/StudentSettings.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { User, Lock, LogOut, Save, Eye, EyeOff, Camera } from 'lucide-react'

export default function StudentSettings() {
  const { user, signOut } = useAuth()
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || '')
      setUsername(user.user_metadata?.username || '')
      setBio(user.user_metadata?.bio || '')
      setAvatarUrl(user.user_metadata?.avatar_url || '')
    }
  }, [user])

  async function updateProfile(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName, username, bio } })
    setMessage(error ? '❌ ' + error.message : '✅ Profile updated!')
    setLoading(false)
    setTimeout(() => setMessage(''), 3000)
  }

  async function updatePassword(e) {
    e.preventDefault()
    if (newPassword !== confirmPassword) { setMessage('❌ Passwords do not match'); return }
    if (newPassword.length < 6) { setMessage('❌ Min 6 characters'); return }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setMessage(error ? '❌ ' + error.message : '✅ Password updated!')
    setLoading(false)
    setTimeout(() => setMessage(''), 3000)
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0]
    if (!file || file.size > 2 * 1024 * 1024) { setMessage('❌ Image must be under 2MB'); return }
    const filePath = `avatars/${user.id}-${Date.now()}.${file.name.split('.').pop()}`
    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true })
    if (uploadError) { setMessage('❌ Upload failed'); return }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath)
    await supabase.auth.updateUser({ data: { avatar_url: publicUrl } })
    setAvatarUrl(publicUrl)
    setMessage('✅ Photo updated!')
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>
      {message && <div className="mb-4 p-3 rounded-lg text-sm bg-blue-900/30 border border-blue-700 text-blue-300">{message}</div>}

      <ThemeCard className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><User className="w-5 h-5 text-blue-400" /> Profile</h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-blue-800/50 border-2 border-blue-500 flex items-center justify-center text-white text-xl overflow-hidden">
              {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : fullName?.charAt(0)?.toUpperCase()}
            </div>
            <label className="absolute -bottom-1 -right-1 bg-blue-600 p-1 rounded-full cursor-pointer"><Camera className="w-3 h-3 text-white" /><input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" /></label>
          </div>
          <div><p className="text-white font-medium">{fullName}</p><p className="text-blue-400 text-sm">{user?.email}</p></div>
        </div>
        <form onSubmit={updateProfile} className="space-y-3">
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white resize-none" />
          <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white"><Save className="w-4 h-4 mr-2" />Save</Button>
        </form>
      </ThemeCard>

      <ThemeCard className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Lock className="w-5 h-5 text-blue-400" /> Password</h2>
        <form onSubmit={updatePassword} className="space-y-3">
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 pr-10 text-white" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2 text-gray-400">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
          </div>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white"><Save className="w-4 h-4 mr-2" />Update Password</Button>
        </form>
      </ThemeCard>

      <ThemeCard>
        <h2 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2"><LogOut className="w-5 h-5" /> Sign Out</h2>
        <Button onClick={signOut} variant="outline" className="border-red-600 text-red-400 hover:bg-red-900/20"><LogOut className="w-4 h-4 mr-2" />Sign Out</Button>
      </ThemeCard>
    </div>
  )
}