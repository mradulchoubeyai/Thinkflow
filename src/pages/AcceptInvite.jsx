import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'

export default function AcceptInvite() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setStatus('error')
      setMessage('Invalid invitation link')
      return
    }
    acceptInvitation(token)
  }, [])

  async function acceptInvitation(token) {
    try {
      // Get the invitation
      const { data: invitation, error: inviteError } = await supabase
        .from('team_members')
        .select('*')
        .eq('id', token)
        .single()

      if (inviteError || !invitation) {
        setStatus('error')
        setMessage('Invitation not found or has expired')
        return
      }

      if (invitation.status !== 'pending') {
        setStatus('error')
        setMessage(`This invitation has already been ${invitation.status}`)
        return
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        // Redirect to login with return URL
        navigate(`/login?redirect=/accept-invite?token=${token}`)
        return
      }

      // Check if email matches
      if (user.email !== invitation.email) {
        setStatus('error')
        setMessage(`This invitation was sent to ${invitation.email}. Please log in with that email address.`)
        return
      }

      // Update invitation
      const { error: updateError } = await supabase
        .from('team_members')
        .update({
          member_id: user.id,
          status: 'active',
          accepted_at: new Date().toISOString()
        })
        .eq('id', token)

      if (updateError) {
        setStatus('error')
        setMessage('Failed to accept invitation')
        return
      }

      setStatus('success')
      setMessage('You have successfully joined the team!')
      
      // Redirect after 3 seconds
      setTimeout(() => navigate('/funnels'), 3000)
    } catch (err) {
      setStatus('error')
      setMessage('Something went wrong')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 flex items-center justify-center">
      <div className="max-w-md w-full bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-8 text-center shadow-xl">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 mx-auto text-purple-400 animate-spin mb-4" />
            <h2 className="text-xl font-semibold text-white">Processing Invitation...</h2>
          </>
        )}
        
        {status === 'success' && (
          <>
            <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Welcome to the Team!</h2>
            <p className="text-purple-200 mb-4">{message}</p>
            <p className="text-sm text-purple-300">Redirecting to dashboard...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <XCircle className="w-12 h-12 mx-auto text-red-400 mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Invitation Error</h2>
            <p className="text-purple-200 mb-6">{message}</p>
            <Button onClick={() => navigate('/')} className="bg-purple-600 text-white hover:bg-purple-700">
              Go to Home
            </Button>
          </>
        )}
      </div>
    </div>
  )
}