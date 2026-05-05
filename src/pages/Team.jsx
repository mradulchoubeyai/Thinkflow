import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Users, Mail, X, Check, Clock, Trash2, UserPlus, Crown, Edit, Eye, AlertCircle } from 'lucide-react'
import { tw } from '../theme'
import ThemeCard from '../components/ui/ThemeCard'

export default function Team() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('viewer')
  const [sendingInvite, setSendingInvite] = useState(false)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  async function fetchTeamMembers() {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) setMembers(data || [])
    setLoading(false)
  }

  async function sendInvite(e) {
    e.preventDefault()
    setError('')
    
    if (!inviteEmail) {
      setError('Please enter an email address')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(inviteEmail)) {
      setError('Please enter a valid email address')
      return
    }

    setSendingInvite(true)

    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setError('You must be logged in to invite members')
      setSendingInvite(false)
      return
    }

    const { data: existing } = await supabase
      .from('team_members')
      .select('*')
      .eq('email', inviteEmail)
      .maybeSingle()

    if (existing) {
      setError('This email has already been invited')
      setSendingInvite(false)
      return
    }

    const { error: insertError } = await supabase
      .from('team_members')
      .insert([{
        owner_id: user.id,
        email: inviteEmail,
        role: inviteRole,
        status: 'pending'
      }])

    if (insertError) {
      console.error('Insert error:', insertError)
      setError('Error sending invite: ' + insertError.message)
    } else {
      alert(`✓ Invitation saved for ${inviteEmail}`)
      setInviteEmail('')
      setShowInviteForm(false)
      fetchTeamMembers()
    }
    setSendingInvite(false)
  }

  async function cancelInvitation(id) {
    if (!confirm('Cancel this invitation?')) return

    setCancellingId(id)

    // Optional: verify permission before delete
    const { data: member, error: checkError } = await supabase
      .from('team_members')
      .select('owner_id')
      .eq('id', id)
      .single()

    if (checkError) {
      alert('Invitation not found')
      setCancellingId(null)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (member.owner_id !== user.id) {
      alert('You are not authorized to cancel this invitation')
      setCancellingId(null)
      return
    }

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Failed to cancel: ' + error.message)
    } else {
      // Remove from UI immediately
      setMembers(prev => prev.filter(m => m.id !== id))
      alert('Invitation cancelled')
      // Optionally refetch to be safe
      fetchTeamMembers()
    }
    setCancellingId(null)
  }

  async function removeMember(id) {
    if (!confirm('Remove this team member?')) return

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)
    
    if (error) {
      alert('Error removing member: ' + error.message)
    } else {
      setMembers(prev => prev.filter(m => m.id !== id))
      alert('Member removed')
      fetchTeamMembers()
    }
  }

  async function updateRole(id, newRole) {
    const { error } = await supabase
      .from('team_members')
      .update({ role: newRole })
      .eq('id', id)
    
    if (!error) {
      fetchTeamMembers()
      alert(`Role updated to ${newRole}`)
    }
  }

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4 text-purple-600" />
      case 'editor': return <Edit className="w-4 h-4 text-blue-600" />
      case 'viewer': return <Eye className="w-4 h-4 text-gray-600" />
      default: return null
    }
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'editor': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'viewer': return 'bg-gray-50 text-gray-700 border-gray-200'
      default: return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-green-50 text-green-700 rounded-full border border-green-200"><Check className="w-3 h-3" /> Active</span>
      case 'pending':
        return <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full border border-yellow-200"><Clock className="w-3 h-3" /> Pending</span>
      default:
        return <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">{status}</span>
    }
  }

  if (loading) return <div className="p-8 text-center text-gray-600">Loading team members...</div>

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-6 h-6" />
            Team Management
          </h1>
          <p className="text-gray-600 mt-1">Invite team members to collaborate</p>
        </div>
        <Button 
          onClick={() => {
            setShowInviteForm(!showInviteForm)
            setError('')
          }}
          className="bg-gray-800 text-white hover:bg-gray-700"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Member
        </Button>
      </div>

      {showInviteForm && (
        <form onSubmit={sendInvite} className="mb-6 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Invite New Team Member</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="colleague@example.com"
                value={inviteEmail}
                onChange={(e) => {
                  setInviteEmail(e.target.value)
                  setError('')
                }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="viewer">👁️ Viewer – Can only view data</option>
                <option value="editor">✏️ Editor – Can edit funnels and leads</option>
                <option value="admin">👑 Admin – Full access</option>
              </select>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
            <div className="flex gap-3">
              <Button type="submit" disabled={sendingInvite} className="bg-gray-800 text-white hover:bg-gray-700">
                {sendingInvite ? 'Saving...' : 'Send Invitation'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowInviteForm(false)} className="border-gray-300 text-gray-700 hover:bg-gray-100">
                Cancel
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Member</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Role</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Invited</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-12 text-gray-500">No team members yet</td></tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{member.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getRoleIcon(member.role)}
                        <select
                          value={member.role}
                          onChange={(e) => updateRole(member.id, e.target.value)}
                          className={`border rounded-lg px-3 py-1 text-sm ${getRoleBadgeColor(member.role)}`}
                          disabled={member.status !== 'active'}
                        >
                          <option value="viewer">Viewer</option>
                          <option value="editor">Editor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-4">{getStatusBadge(member.status)}</td>
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(member.invited_at).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {member.status === 'pending' ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => cancelInvitation(member.id)} 
                          disabled={cancellingId === member.id}
                          className="border-red-300 text-red-600 hover:bg-red-50"
                        >
                          {cancellingId === member.id ? '...' : <><X className="w-4 h-4 mr-1" /> Cancel</>}
                        </Button>
                      ) : member.status === 'active' && (
                        <Button variant="outline" size="sm" onClick={() => removeMember(member.id)} className="border-red-300 text-red-600 hover:bg-red-50">
                          <Trash2 className="w-4 h-4 mr-1" /> Remove
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
        <h3 className="font-semibold text-gray-800 mb-3">Role Permissions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-white rounded-lg border border-gray-200">
            <Eye className="w-4 h-4 text-gray-600 mb-1" />
            <p className="font-medium text-gray-800">Viewer</p>
            <p className="text-gray-500 text-xs">View only, cannot edit</p>
          </div>
          <div className="p-3 bg-white rounded-lg border border-gray-200">
            <Edit className="w-4 h-4 text-blue-600 mb-1" />
            <p className="font-medium text-gray-800">Editor</p>
            <p className="text-gray-500 text-xs">Can edit funnels and leads</p>
          </div>
          <div className="p-3 bg-white rounded-lg border border-gray-200">
            <Crown className="w-4 h-4 text-purple-600 mb-1" />
            <p className="font-medium text-gray-800">Admin</p>
            <p className="text-gray-500 text-xs">Full access including team management</p>
          </div>
        </div>
      </div>
    </div>
  )
}