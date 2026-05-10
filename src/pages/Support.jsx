// src/pages/Support.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  MessageCircle, Plus, Send, Clock, CheckCircle, XCircle,
  AlertCircle, ChevronRight, X, RefreshCw
} from 'lucide-react'

export default function Support() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showNewTicket, setShowNewTicket] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [messages, setMessages] = useState([])
  
  // New ticket form
  const [subject, setSubject] = useState('')
  const [category, setCategory] = useState('general')
  const [ticketMessage, setTicketMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  
  // Reply form
  const [replyMessage, setReplyMessage] = useState('')
  const [sendingReply, setSendingReply] = useState(false)

  useEffect(() => { fetchTickets() }, [])

  async function fetchTickets() {
    const { data } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', user?.id)
      .order('updated_at', { ascending: false })
    if (data) setTickets(data)
    setLoading(false)
  }

  async function fetchMessages(ticketId) {
    const { data } = await supabase
      .from('ticket_messages')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true })
    if (data) setMessages(data)
  }

  async function createTicket(e) {
    e.preventDefault()
    if (!subject.trim() || !ticketMessage.trim()) { alert('Please fill all fields'); return }
    setSubmitting(true)

    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .insert([{ user_id: user.id, subject: subject.trim(), category, status: 'open' }])
      .select().single()

    if (!error && ticket) {
      await supabase.from('ticket_messages').insert([{
        ticket_id: ticket.id, user_id: user.id, message: ticketMessage.trim()
      }])
      setShowNewTicket(false); setSubject(''); setTicketMessage(''); setCategory('general')
      fetchTickets()
    } else { alert('Error: ' + error?.message) }
    setSubmitting(false)
  }

  async function sendReply(e) {
    e.preventDefault()
    if (!replyMessage.trim()) return
    setSendingReply(true)

    const { error } = await supabase.from('ticket_messages').insert([{
      ticket_id: selectedTicket.id, user_id: user.id, message: replyMessage.trim()
    }])

    if (!error) {
      setReplyMessage('')
      fetchMessages(selectedTicket.id)
      await supabase.from('support_tickets').update({ 
        updated_at: new Date().toISOString(), last_reply_by: 'user' 
      }).eq('id', selectedTicket.id)
      fetchTickets()
    }
    setSendingReply(false)
  }

  function openTicket(ticket) {
    setSelectedTicket(ticket)
    fetchMessages(ticket.id)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open': return <AlertCircle className="w-4 h-4 text-yellow-400" />
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-400" />
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'closed': return <XCircle className="w-4 h-4 text-gray-400" />
      default: return <AlertCircle className="w-4 h-4" />
    }
  }

  const categories = [
    { value: 'general', label: 'General' },
    { value: 'billing', label: 'Billing' },
    { value: 'technical', label: 'Technical' },
    { value: 'feature', label: 'Feature Request' },
    { value: 'bug', label: 'Bug Report' },
  ]

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div></div>

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold text-white">Support</h1><p className="text-purple-300 text-sm mt-1">Get help with your account</p></div>
        <Button onClick={() => { setShowNewTicket(!showNewTicket); setSelectedTicket(null) }} className="bg-purple-600 hover:bg-purple-700 text-white">
          <Plus className="w-4 h-4 mr-2" />{showNewTicket ? 'Cancel' : 'New Ticket'}
        </Button>
      </div>

      {/* New Ticket Form */}
      {showNewTicket && (
        <form onSubmit={createTicket} className="mb-6 p-6 bg-purple-900/30 rounded-xl border border-purple-800/50">
          <h2 className="text-white font-semibold text-lg mb-4">Create Support Ticket</h2>
          <div className="space-y-4">
            <div><label className="block text-sm text-purple-300 mb-1">Subject</label><input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief description of your issue" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required /></div>
            <div><label className="block text-sm text-purple-300 mb-1">Category</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500">{categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
            <div><label className="block text-sm text-purple-300 mb-1">Message</label><textarea value={ticketMessage} onChange={(e) => setTicketMessage(e.target.value)} rows={4} placeholder="Describe your issue in detail..." className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" required /></div>
            <Button type="submit" disabled={submitting} className="bg-purple-600 hover:bg-purple-700 text-white">{submitting ? 'Submitting...' : 'Submit Ticket'}</Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="lg:col-span-1">
          <ThemeCard className="p-4">
            <h3 className="text-white font-semibold mb-3">My Tickets</h3>
            {tickets.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">No tickets yet</p>
            ) : (
              <div className="space-y-2">
                {tickets.map(ticket => (
                  <button key={ticket.id} onClick={() => openTicket(ticket)}
                    className={`w-full text-left p-3 rounded-lg transition ${selectedTicket?.id === ticket.id ? 'bg-purple-600/30 border border-purple-500/50' : 'hover:bg-purple-800/20 border border-transparent'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm font-medium truncate flex-1">{ticket.subject}</span>
                      {getStatusIcon(ticket.status)}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="px-1.5 py-0.5 rounded bg-gray-800">{ticket.category}</span>
                      <span>{new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ThemeCard>
        </div>

        {/* Ticket Detail + Messages */}
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <ThemeCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-white font-semibold text-lg">{selectedTicket.subject}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">{selectedTicket.category}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-900/50 text-yellow-300 border border-yellow-700">{selectedTicket.status}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              {/* Messages */}
              <div className="space-y-3 max-h-80 overflow-y-auto mb-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.is_admin ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] rounded-xl px-4 py-3 ${msg.is_admin ? 'bg-blue-900/30 border border-blue-800/50 text-blue-200' : 'bg-purple-600/30 border border-purple-700/50 text-purple-200'}`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      <p className="text-xs mt-1 opacity-60">{new Date(msg.created_at).toLocaleString('en-IN')} {msg.is_admin ? '• Support Team' : ''}</p>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && <p className="text-center text-gray-500 py-8">No messages yet</p>}
              </div>

              {/* Reply Form */}
              {selectedTicket.status !== 'closed' && selectedTicket.status !== 'resolved' && (
                <form onSubmit={sendReply} className="flex gap-2">
                  <input type="text" value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Type your reply..." className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  <Button type="submit" disabled={sendingReply || !replyMessage.trim()} className="bg-purple-600 hover:bg-purple-700 text-white"><Send className="w-4 h-4" /></Button>
                </form>
              )}
            </ThemeCard>
          ) : (
            <div className="text-center py-16 bg-purple-900/20 rounded-xl border border-purple-800/50">
              <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-white text-lg font-medium mb-2">Select a ticket</p>
              <p className="text-gray-400 text-sm">Choose a ticket from the left to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}