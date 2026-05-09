import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { Sparkles, MessageCircle } from 'lucide-react'
import { generatePersonalizedMessage } from '../services/aiWhatsAppService'

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLead, setSelectedLead] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [leadLimit, setLeadLimit] = useState(null)
  const [leadUsage, setLeadUsage] = useState(0)
  
  // WhatsApp states
  const [templates, setTemplates] = useState([])
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [customMessage, setCustomMessage] = useState('')
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false)
  
  // AI message generation states
  const [aiPurpose, setAiPurpose] = useState('introduction')
  const [generatingAI, setGeneratingAI] = useState(false)

  useEffect(() => {
    fetchLeads()
    fetchTemplates()
    fetchLeadLimit()
  }, [])

  async function fetchLeads() {
    const { data, error } = await supabase
      .from('leads')
      .select('*, funnels(title)')
      .order('created_at', { ascending: false })
    if (!error) {
      setLeads(data)
      setLeadUsage(data?.length || 0)
    }
    setLoading(false)
  }

  async function fetchTemplates() {
    const { data, error } = await supabase
      .from('whatsapp_templates')
      .select('id, name, content')
      .order('created_at', { ascending: false })
    if (!error) setTemplates(data)
  }

  async function fetchLeadLimit() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    const { data: subData } = await supabase
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
    
    const planName = subData?.plan_name || 'free'
    const limits = {
      free: 100,
      starter: 500,
      professional: 2000,
      enterprise: Infinity
    }
    setLeadLimit(limits[planName])
  }

  async function updateLeadStatus(id, newStatus) {
    const { error } = await supabase
      .from('leads')
      .update({ status: newStatus })
      .eq('id', id)
    if (!error) {
      setLeads(leads.map(lead => 
        lead.id === id ? { ...lead, status: newStatus } : lead
      ))
    }
  }

  async function updateLeadTags(id, tags) {
    const { error } = await supabase
      .from('leads')
      .update({ tags })
      .eq('id', id)
    if (!error) {
      setLeads(leads.map(lead => 
        lead.id === id ? { ...lead, tags } : lead
      ))
    }
  }

  // AI Message Generator
  async function handleAIMessage() {
    if (!selectedLead) return
    
    setGeneratingAI(true)
    try {
      const message = await generatePersonalizedMessage(selectedLead, aiPurpose)
      setCustomMessage(message)
    } catch (error) {
      console.error('AI generation failed:', error)
      alert('AI generation failed. Please try again or type manually.')
    }
    setGeneratingAI(false)
  }

  async function sendWhatsApp(leadId, templateId, message) {
    if (!message && !templateId) {
      alert('Please select a template or enter a message')
      return
    }

    setSendingWhatsApp(true)
    
    const lead = leads.find(l => l.id === leadId)
    if (!lead?.phone) {
      alert('Lead has no phone number')
      setSendingWhatsApp(false)
      return
    }

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        alert('Please log in again')
        setSendingWhatsApp(false)
        return
      }

      let finalMessage = message
      if (templateId) {
        const template = templates.find(t => t.id === templateId)
        if (template) finalMessage = template.content
      }

      // Replace {{name}} with actual lead name
      finalMessage = finalMessage.replace(/\{\{name\}\}/g, lead.name || 'there')

      const { error } = await supabase
        .from('whatsapp_messages')
        .insert({
          user_id: user.id,
          lead_id: leadId,
          template_id: templateId || null,
          phone_number: lead.phone,
          message: finalMessage,
          status: 'sent',
          sent_at: new Date().toISOString()
        })

      if (error) {
        console.error('Database error:', error)
        alert('Error saving message: ' + error.message)
      } else {
        alert('✓ WhatsApp message recorded!')
        setSelectedTemplate('')
        setCustomMessage('')
      }
    } catch (err) {
      console.error('Error:', err)
      alert('Error: ' + err.message)
    }
    
    setSendingWhatsApp(false)
  }

  // Open WhatsApp with prefilled message
  function openWhatsApp(phone, message) {
    if (!phone || !message) return
    const cleanPhone = phone.replace(/\D/g, '')
    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/${cleanPhone}?text=${encodedMessage}`, '_blank')
  }

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getUsagePercentage = () => {
    if (!leadLimit || leadLimit === Infinity) return 0
    return Math.min((leadUsage / leadLimit) * 100, 100)
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading leads...</div>

  return (
    <SubscriptionGuard feature="leads">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Leads</h1>
          <Button 
            onClick={() => alert('CSV export coming soon!')}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            Export CSV
          </Button>
        </div>

        {/* Lead Usage Indicator */}
        {leadLimit && leadLimit !== Infinity && (
          <div className="mb-6 p-4 bg-purple-900/30 rounded-xl border border-purple-800/50">
            <div className="flex justify-between text-sm text-purple-300 mb-2">
              <span>Lead Usage</span>
              <span>{leadUsage} / {leadLimit}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${getUsagePercentage()}%` }}
              />
            </div>
            {leadUsage >= leadLimit && (
              <p className="text-yellow-400 text-sm mt-2">
                Lead limit reached. <Link to="/pricing" className="underline">Upgrade</Link> to capture more leads.
              </p>
            )}
            {leadUsage >= leadLimit * 0.8 && leadUsage < leadLimit && (
              <p className="text-yellow-400 text-xs mt-2">
                You're approaching your lead limit. <Link to="/pricing" className="underline">Upgrade</Link> for more.
              </p>
            )}
          </div>
        )}

        {/* Search and Filter */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200 placeholder-gray-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="lost">Lost</option>
          </select>
        </div>

        {/* Leads Table */}
        <div className="overflow-x-auto bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-purple-800/50 bg-purple-900/50">
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Name</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Email</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Phone</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Funnel</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Status</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Tags</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Date</th>
                <th className="text-left p-3 text-sm font-semibold text-purple-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="border-b border-purple-800/30 hover:bg-purple-900/20 transition">
                  <td className="p-3 text-gray-200">{lead.name}</td>
                  <td className="p-3 text-gray-300">{lead.email}</td>
                  <td className="p-3 text-gray-300">{lead.phone || '—'}</td>
                  <td className="p-3 text-gray-300">{lead.funnels?.title || '—'}</td>
                  <td className="p-3">
                    <select
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                      className="bg-gray-800 border border-purple-700 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      placeholder="Add tags"
                      value={lead.tags?.join(', ') || ''}
                      onChange={(e) => updateLeadTags(lead.id, e.target.value.split(',').map(t => t.trim()))}
                      className="bg-gray-800 border border-purple-700 rounded-md px-2 py-1 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200 placeholder-gray-500"
                    />
                  </td>
                  <td className="p-3 text-gray-300">{new Date(lead.created_at).toLocaleDateString()}</td>
                  <td className="p-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedLead(lead)
                        setSelectedTemplate('')
                        setCustomMessage('')
                        setAiPurpose('introduction')
                      }}
                      className="border-purple-600 text-purple-300 hover:bg-purple-800"
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Lead Detail Modal */}
        {selectedLead && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <ThemeCard className="max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-xl font-bold text-white mb-4">Lead Details</h2>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-purple-400 mb-0.5">Name</p>
                    <p className="text-white">{selectedLead.name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-purple-400 mb-0.5">Status</p>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      selectedLead.status === 'new' ? 'bg-blue-900/50 text-blue-300' :
                      selectedLead.status === 'contacted' ? 'bg-yellow-900/50 text-yellow-300' :
                      selectedLead.status === 'qualified' ? 'bg-green-900/50 text-green-300' :
                      'bg-red-900/50 text-red-300'
                    }`}>
                      {selectedLead.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-purple-400 mb-0.5">Email</p>
                    <p className="text-white text-sm">{selectedLead.email || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-purple-400 mb-0.5">Phone</p>
                    <p className="text-white">{selectedLead.phone || '—'}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-purple-400 mb-0.5">Funnel</p>
                  <p className="text-white text-sm">{selectedLead.funnels?.title || '—'}</p>
                </div>
                
                <div>
                  <p className="text-xs text-purple-400 mb-0.5">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedLead.tags?.length > 0 ? selectedLead.tags.map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 bg-purple-800/50 rounded-full text-xs text-purple-300">
                        {tag}
                      </span>
                    )) : <span className="text-gray-500 text-sm">No tags</span>}
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-purple-400 mb-0.5">Notes</p>
                  <textarea
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200 placeholder-gray-500 text-sm resize-none"
                    rows="2"
                    placeholder="Add notes..."
                    value={selectedLead.notes || ''}
                    onChange={async (e) => {
                      const { error } = await supabase
                        .from('leads')
                        .update({ notes: e.target.value })
                        .eq('id', selectedLead.id)
                      if (!error) {
                        setSelectedLead({ ...selectedLead, notes: e.target.value })
                        fetchLeads()
                      }
                    }}
                  />
                </div>

                {/* UTM Info */}
                {(selectedLead.utm_source || selectedLead.utm_medium || selectedLead.utm_campaign) && (
                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <p className="text-xs text-purple-400 mb-2">UTM Tracking</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {selectedLead.utm_source && (
                        <div>
                          <span className="text-gray-500">Source:</span>
                          <span className="text-white ml-1">{selectedLead.utm_source}</span>
                        </div>
                      )}
                      {selectedLead.utm_medium && (
                        <div>
                          <span className="text-gray-500">Medium:</span>
                          <span className="text-white ml-1">{selectedLead.utm_medium}</span>
                        </div>
                      )}
                      {selectedLead.utm_campaign && (
                        <div>
                          <span className="text-gray-500">Campaign:</span>
                          <span className="text-white ml-1">{selectedLead.utm_campaign}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* WhatsApp Section */}
                <div className="pt-4 border-t border-purple-800/50">
                  <label className="flex text-sm font-medium text-purple-300 mb-3 items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-green-400" />
                    Send WhatsApp Message
                  </label>
                  
                  {/* AI Message Generator */}
                  <div className="mb-3 p-3 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-lg border border-purple-700">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      <span className="text-xs text-purple-300 font-medium">AI Message Writer</span>
                    </div>
                    <select
                      value={aiPurpose}
                      onChange={(e) => setAiPurpose(e.target.value)}
                      className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="introduction">👋 Introduction</option>
                      <option value="followup">📞 Follow-up</option>
                      <option value="offer">🎉 Special Offer</option>
                      <option value="meeting">📅 Schedule Meeting</option>
                      <option value="nurture">💬 Nurture / Check-in</option>
                    </select>
                    <Button
                      onClick={handleAIMessage}
                      disabled={generatingAI}
                      size="sm"
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500"
                    >
                      {generatingAI ? (
                        <>
                          <Sparkles className="w-3 h-3 mr-1 animate-spin" />
                          Writing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 mr-1" />
                          Generate AI Message
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {/* Template Selector */}
                  <select
                    value={selectedTemplate}
                    onChange={(e) => {
                      setSelectedTemplate(e.target.value)
                      if (e.target.value) {
                        const template = templates.find(t => t.id === e.target.value)
                        if (template) setCustomMessage(template.content)
                      }
                    }}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select template...</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  
                  {/* Message Input */}
                  <textarea
                    placeholder="Type your message or use AI/Template above..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    rows={4}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-1 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                  <p className="text-xs text-gray-500 mb-3">{customMessage.length}/250 characters</p>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => sendWhatsApp(selectedLead.id, selectedTemplate, customMessage)}
                      disabled={sendingWhatsApp || !customMessage.trim()}
                      size="sm"
                      className="flex-1 bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      {sendingWhatsApp ? 'Logging...' : 'Log Message'}
                    </Button>
                    
                    {selectedLead?.phone && customMessage && (
                      <Button
                        onClick={() => openWhatsApp(selectedLead.phone, customMessage)}
                        size="sm"
                        className="bg-green-600 text-white hover:bg-green-700 flex items-center gap-1"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Open WhatsApp
                      </Button>
                    )}
                  </div>
                  
                  {/* WhatsApp Message History */}
                  <div className="mt-4 pt-3 border-t border-purple-800/30">
                    <p className="text-xs text-gray-500 mb-2">Message History</p>
                    <WhatsAppHistory leadId={selectedLead.id} />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex justify-end">
                <Button 
                  onClick={() => setSelectedLead(null)}
                  className="border-purple-600 text-purple-300 hover:bg-purple-800"
                  variant="outline"
                >
                  Close
                </Button>
              </div>
            </ThemeCard>
          </div>
        )}
      </div>
    </SubscriptionGuard>
  )
}

// WhatsApp Message History Component
function WhatsAppHistory({ leadId }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!leadId) return
    fetchMessages()
  }, [leadId])

  async function fetchMessages() {
    const { data } = await supabase
      .from('whatsapp_messages')
      .select('*')
      .eq('lead_id', leadId)
      .order('sent_at', { ascending: false })
      .limit(10)
    if (data) setMessages(data)
    setLoading(false)
  }

  if (loading) return <p className="text-gray-500 text-xs">Loading...</p>
  if (messages.length === 0) return <p className="text-gray-500 text-xs">No messages sent yet</p>

  return (
    <div className="space-y-2 max-h-32 overflow-y-auto">
      {messages.map(msg => (
        <div key={msg.id} className="bg-gray-800/50 rounded-lg p-2 text-xs">
          <p className="text-gray-300">{msg.message}</p>
          <div className="flex justify-between mt-1">
            <span className="text-gray-500">{new Date(msg.sent_at).toLocaleString()}</span>
            <span className={`px-1.5 py-0.5 rounded text-xs ${
              msg.status === 'sent' ? 'bg-green-900/50 text-green-400' :
              msg.status === 'failed' ? 'bg-red-900/50 text-red-400' :
              'bg-gray-700 text-gray-400'
            }`}>{msg.status}</span>
          </div>
        </div>
      ))}
    </div>
  )
}