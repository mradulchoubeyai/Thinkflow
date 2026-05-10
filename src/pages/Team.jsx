// src/pages/Team.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  Users, Mail, X, Check, Clock, Trash2, UserPlus, Crown, Edit, Eye, AlertCircle,
  Copy, RefreshCw, Shield, UserCheck, Link2, History, Filter
} from 'lucide-react'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { useAuth } from '../context/AuthContext'

export default function Team() {
  const { user: currentUser } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('viewer')
  const [sendingInvite, setSendingInvite] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [removingId, setRemovingId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [stats, setStats] = useState({ total: 0, active: 0, pending: 0, admins: 0 })

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  async function fetchTeamMembers() {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('owner_id', currentUser?.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setMembers(data)
      setStats({
        total: data.length,
        active: data.filter(m => m.status === 'active').length,
        pending: data.filter(m => m.status === 'pending').length,
        admins: data.filter(m => m.role === 'admin').length
      })
    }
    setLoading(false)
  }

  async function sendInvite(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!inviteEmail.trim()) {
      setError('Please enter an email address')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(inviteEmail)) {
      setError('Please enter a valid email address')
      return
    }

    // Don't invite yourself
    if (inviteEmail.toLowerCase() === currentUser?.email?.toLowerCase()) {
      setError("You can't invite yourself")
      return
    }

    setSendingInvite(true)

    // Check if already invited or a member
    const { data: existing } = await supabase
      .from('team_members')
      .select('*')
      .eq('email', inviteEmail)
      .eq('owner_id', currentUser?.id)
      .maybeSingle()

    if (existing) {
      if (existing.status === 'active') {
        setError('This person is already a team member')
      } else {
        setError('This email has already been invited. Check pending invitations.')
      }
      setSendingInvite(false)
      return
    }

    // Generate invitation token
    const invitationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

    const { error: insertError } = await supabase
      .from('team_members')
      .insert([{
        owner_id: currentUser?.id,
        email: inviteEmail,
        role: inviteRole,
        status: 'pending',
        invitation_token: invitationToken,
        invited_at: new Date().toISOString()
      }])

    if (insertError) {
      console.error('Insert error:', insertError)
      setError('Error sending invite: ' + insertError.message)
    } else {
      setSuccess(`✅ Invitation sent to ${inviteEmail}`)
      setInviteEmail('')
      setInviteRole('viewer')
      fetchTeamMembers()
      
      // Hide success after 3 seconds
      setTimeout(() => setSuccess(''), 3000)
    }
    setSendingInvite(false)
  }

  async function cancelInvitation(id) {
    if (!confirm('Cancel this invitation? They will no longer be able to join.')) return

    setCancellingId(id)
    setError('')

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)
      .eq('owner_id', currentUser?.id)

    if (error) {
      console.error('Cancel error:', error)
      setError('Failed to cancel: ' + error.message)
    } else {
      setMembers(prev => prev.filter(m => m.id !== id))
      setSuccess('✅ Invitation cancelled')
      setTimeout(() => setSuccess(''), 3000)
      fetchTeamMembers()
    }
    setCancellingId(null)
  }

  async function removeMember(id, email) {
    if (!confirm(`Remove ${email} from your team? They will lose all access.`)) return

    setRemovingId(id)
    setError('')

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)
      .eq('owner_id', currentUser?.id)

    if (error) {
      console.error('Remove error:', error)
      setError('Failed to remove: ' + error.message)
    } else {
      setMembers(prev => prev.filter(m => m.id !== id))
      setSuccess(`✅ ${email} removed from team`)
      setTimeout(() => setSuccess(''), 3000)
      fetchTeamMembers()
    }
    setRemovingId(null)
  }

  async function updateRole(id, newRole) {
    const { error } = await supabase
      .from('team_members')
      .update({ role: newRole })
      .eq('id', id)
      .eq('owner_id', currentUser?.id)
    
    if (!error) {
      setMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m))
      setSuccess('✅ Role updated')
      setTimeout(() => setSuccess(''), 2000)
      fetchTeamMembers()
    } else {
      setError('Failed to update role')
    }
  }

  async function resendInvitation(id, email) {
    const newToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    
    const { error } = await supabase
      .from('team_members')
      .update({ 
        invitation_token: newToken,
        invited_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('owner_id', currentUser?.id)

    if (!error) {
      const inviteLink = `${window.location.origin}/accept-invite?token=${newToken}`
      await navigator.clipboard.writeText(inviteLink)
      setSuccess(`✅ Invitation link copied! Share it with ${email}`)
      setTimeout(() => setSuccess(''), 4000)
      fetchTeamMembers()
    } else {
      setError('Failed to resend invitation')
    }
  }

  const filteredMembers = members.filter(m => {
    if (statusFilter === 'all') return true
    return m.status === statusFilter
  })

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4 text-amber-400" />
      case 'editor': return <Edit className="w-4 h-4 text-blue-400" />
      case 'viewer': return <Eye className="w-4 h-4 text-gray-400" />
      default: return null
    }
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-amber-900/30 text-amber-300 border-amber-700'
      case 'editor': return 'bg-blue-900/30 text-blue-300 border-blue-700'
      case 'viewer': return 'bg-gray-800 text-gray-300 border-gray-600'
      default: return 'bg-gray-800 text-gray-300 border-gray-600'
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-green-900/40 text-green-300 rounded-full border border-green-700/50">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
            Active
          </span>
        )
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-yellow-900/40 text-yellow-300 rounded-full border border-yellow-700/50">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        )
      default:
        return (
          <span className="text-xs px-2.5 py-1 bg-gray-800 rounded-full text-gray-400 border border-gray-700">
            {status}
          </span>
        )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    )
  }

  return (
    <SubscriptionGuard feature="team">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-purple-400" />
              Team Management
            </h1>
            <p className="text-purple-300 mt-1">Invite team members and manage permissions</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => {
                setShowInviteForm(!showInviteForm)
                setError('')
                setSuccess('')
              }}
              className="bg-purple-600 text-white hover:bg-purple-700"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {showInviteForm ? 'Close' : 'Invite Member'}
            </Button>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm flex items-center gap-2">
            <Check className="w-4 h-4" />
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-purple-900/30 rounded-xl border border-purple-800/50 p-4">
            <div className="flex items-center gap-2 text-purple-300 text-sm mb-1">
              <Users className="w-4 h-4" /> Total
            </div>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="bg-green-900/20 rounded-xl border border-green-800/50 p-4">
            <div className="flex items-center gap-2 text-green-400 text-sm mb-1">
              <UserCheck className="w-4 h-4" /> Active
            </div>
            <p className="text-2xl font-bold text-white">{stats.active}</p>
          </div>
          <div className="bg-yellow-900/20 rounded-xl border border-yellow-800/50 p-4">
            <div className="flex items-center gap-2 text-yellow-400 text-sm mb-1">
              <Clock className="w-4 h-4" /> Pending
            </div>
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
          </div>
          <div className="bg-amber-900/20 rounded-xl border border-amber-800/50 p-4">
            <div className="flex items-center gap-2 text-amber-400 text-sm mb-1">
              <Crown className="w-4 h-4" /> Admins
            </div>
            <p className="text-2xl font-bold text-white">{stats.admins}</p>
          </div>
        </div>

        {/* Invite Form */}
        {showInviteForm && (
          <form onSubmit={sendInvite} className="mb-6 p-6 bg-gradient-to-br from-purple-900/40 to-violet-900/40 backdrop-blur-sm rounded-xl border border-purple-700/50">
            <h2 className="font-semibold text-white text-lg mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-purple-400" />
              Invite New Team Member
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-purple-300 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="colleague@example.com"
                  value={inviteEmail}
                  onChange={(e) => {
                    setInviteEmail(e.target.value)
                    setError('')
                  }}
                  className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="viewer">👁️ Viewer — View only</option>
                  <option value="editor">✏️ Editor — Edit content</option>
                  <option value="admin">👑 Admin — Full access</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button type="submit" disabled={sendingInvite} className="bg-purple-600 text-white hover:bg-purple-700 px-6">
                {sendingInvite ? (
                  <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
                ) : (
                  <><Mail className="w-4 h-4 mr-2" /> Send Invitation</>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowInviteForm(false)} className="border-gray-600 text-gray-300 hover:bg-gray-800">
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Status Filter */}
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-400" />
          {['all', 'active', 'pending'].map(filter => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-sm capitalize transition ${
                statusFilter === filter 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {filter}
              {filter !== 'all' && (
                <span className="ml-1 text-xs opacity-75">
                  ({filter === 'active' ? stats.active : stats.pending})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Members Table */}
        <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-900/50 border-b border-purple-800/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-purple-300">Member</th>
                  <th className="text-left p-4 text-sm font-semibold text-purple-300">Role</th>
                  <th className="text-left p-4 text-sm font-semibold text-purple-300">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-purple-300">Invited / Joined</th>
                  <th className="text-right p-4 text-sm font-semibold text-purple-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16">
                      <Users className="w-12 h-12 mx-auto text-gray-600 mb-3" />
                      <p className="text-gray-400 text-lg mb-1">No team members yet</p>
                      <p className="text-gray-500 text-sm mb-4">Invite colleagues to collaborate on your funnels and leads</p>
                      <Button onClick={() => setShowInviteForm(true)} className="bg-purple-600 text-white">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Invite Your First Member
                      </Button>
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member) => (
                    <tr key={member.id} className="border-b border-purple-800/30 hover:bg-purple-900/20 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-purple-800/50 border border-purple-700 flex items-center justify-center text-purple-300 font-semibold text-sm">
                            {member.email?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{member.email}</p>
                            <p className="text-gray-500 text-xs">
                              {member.status === 'active' ? 'Active member' : 'Awaiting acceptance'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getRoleIcon(member.role)}
                          <select
                            value={member.role}
                            onChange={(e) => updateRole(member.id, e.target.value)}
                            className={`border rounded-lg px-3 py-1.5 text-sm font-medium ${getRoleBadgeColor(member.role)} cursor-pointer`}
                            disabled={member.status !== 'active'}
                          >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                      </td>
                      <td className="p-4">{getStatusBadge(member.status)}</td>
                      <td className="p-4">
                        <div className="text-sm">
                          <p className="text-gray-300 flex items-center gap-1">
                            <History className="w-3 h-3 text-gray-500" />
                            {new Date(member.invited_at || member.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric'
                            })}
                          </p>
                          {member.accepted_at && (
                            <p className="text-green-400 text-xs mt-0.5">
                              Joined {new Date(member.accepted_at).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric'
                              })}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          {member.status === 'pending' ? (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => resendInvitation(member.id, member.email)}
                                className="border-blue-600 text-blue-400 hover:bg-blue-900/20 text-xs"
                                title="Copy invitation link"
                              >
                                <Copy className="w-3.5 h-3.5 mr-1" /> Resend
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => cancelInvitation(member.id)}
                                disabled={cancellingId === member.id}
                                className="border-red-600 text-red-400 hover:bg-red-900/30 text-xs"
                              >
                                {cancellingId === member.id ? (
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <X className="w-3.5 h-3.5" />
                                )}
                              </Button>
                            </>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeMember(member.id, member.email)}
                              disabled={removingId === member.id}
                              className="border-red-600/50 text-red-400 hover:bg-red-900/20 text-xs"
                            >
                              {removingId === member.id ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <><Trash2 className="w-3.5 h-3.5 mr-1" /> Remove</>
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Permissions Guide */}
        <div className="mt-6 p-5 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-400" />
            Role Permissions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-700/50 hover:border-purple-600 transition">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-5 h-5 text-gray-400" />
                <p className="font-semibold text-white">Viewer</p>
              </div>
              <ul className="space-y-1.5 text-xs text-purple-300">
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> View funnels</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> View leads</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> View analytics</li>
                <li className="flex items-center gap-1"><X className="w-3 h-3 text-red-500" /> Cannot edit anything</li>
              </ul>
            </div>
            <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-700/50 hover:border-purple-600 transition">
              <div className="flex items-center gap-2 mb-2">
                <Edit className="w-5 h-5 text-blue-400" />
                <p className="font-semibold text-white">Editor</p>
              </div>
              <ul className="space-y-1.5 text-xs text-purple-300">
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> All Viewer permissions</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Create & edit funnels</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Manage leads</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Send WhatsApp/Email</li>
              </ul>
            </div>
            <div className="p-4 bg-amber-900/10 rounded-lg border border-amber-700/30 hover:border-amber-600 transition">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <p className="font-semibold text-white">Admin</p>
              </div>
              <ul className="space-y-1.5 text-xs text-purple-300">
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> All Editor permissions</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Manage team</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Access billing</li>
                <li className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Full account access</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}