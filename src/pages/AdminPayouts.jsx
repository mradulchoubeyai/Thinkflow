// src/pages/AdminPayouts.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { IndianRupee, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'

export default function AdminPayouts() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)

  useEffect(() => { fetchRequests() }, [])

  async function fetchRequests() {
    const { data } = await supabase
      .from('payout_requests')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setRequests(data)
    setLoading(false)
  }

  async function handleAction(id, status) {
    setProcessing(id)
    const updates = { status }
    if (status === 'paid') {
      updates.paid_at = new Date().toISOString()
      // Also add to payouts table
      const request = requests.find(r => r.id === id)
      if (request) {
        await supabase.from('payouts').insert([{
          coach_id: request.coach_id,
          amount: request.amount,
          status: 'paid',
          paid_at: new Date().toISOString()
        }])
      }
    }
    await supabase.from('payout_requests').update(updates).eq('id', id)
    fetchRequests()
    setProcessing(null)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>

  const pending = requests.filter(r => r.status === 'pending')
  const completed = requests.filter(r => r.status !== 'pending')

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Payout Requests</h1>

      {/* Pending */}
      <div className="mb-8">
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-yellow-400" /> Pending ({pending.length})</h2>
        {pending.length === 0 ? (
          <ThemeCard><p className="text-gray-400 text-center py-4">No pending requests</p></ThemeCard>
        ) : (
          <div className="space-y-3">
            {pending.map(req => (
              <ThemeCard key={req.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold text-lg"><IndianRupee className="w-4 h-4 inline mr-1" />{req.amount}</p>
                    <p className="text-gray-400 text-sm">UPI: {req.upi_id || 'Bank Transfer'}</p>
                    <p className="text-gray-500 text-xs mt-1">{new Date(req.created_at).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAction(req.id, 'paid')} disabled={processing === req.id} className="bg-green-600 hover:bg-green-700 text-white">
                      <CheckCircle className="w-4 h-4 mr-1" />{processing === req.id ? '...' : 'Mark Paid'}
                    </Button>
                    <Button size="sm" onClick={() => handleAction(req.id, 'rejected')} disabled={processing === req.id} className="bg-red-600 hover:bg-red-700 text-white">
                      <XCircle className="w-4 h-4 mr-1" />Reject
                    </Button>
                  </div>
                </div>
              </ThemeCard>
            ))}
          </div>
        )}
      </div>

      {/* History */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">History ({completed.length})</h2>
        {completed.length === 0 ? (
          <ThemeCard><p className="text-gray-400 text-center py-4">No past requests</p></ThemeCard>
        ) : (
          <div className="space-y-2">
            {completed.map(req => (
              <ThemeCard key={req.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${req.status === 'paid' ? 'bg-green-600/20' : 'bg-red-600/20'}`}>
                    {req.status === 'paid' ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
                  </div>
                  <div>
                    <p className="text-white font-medium">₹{req.amount}</p>
                    <p className="text-gray-400 text-xs">{new Date(req.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${req.status === 'paid' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>{req.status}</span>
              </ThemeCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}