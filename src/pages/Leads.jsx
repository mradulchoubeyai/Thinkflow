import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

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

  async function checkLeadLimit() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    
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
    const limit = limits[planName]
    
    const { count } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    
    if ((count || 0) >= limit) {
      alert(`You've reached your lead limit (${limit}). Upgrade to capture more leads.`)
      return false
    }
    
    // Show warning if approaching limit
    const remaining = limit - (count || 0)
    if (remaining <= 10 && limit !== Infinity) {
      alert(`Warning: You only have ${remaining} lead credits left. Upgrade to get more.`)
    }
    
    return true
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

      const { error } = await supabase
        .from('whatsapp_messages')
        .insert({
          user_id: user.id,
          lead_id: leadId,
          template_id: templateId || null,
          phone_number: lead.phone,
          message: finalMessage || message,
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
        fetchLeads()
      }
    } catch (err) {
      console.error('Error:', err)
      alert('Error: ' + err.message)
    }
    
    setSendingWhatsApp(false)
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
                  <td className="p-3 text-gray-300">{lead.phone}</td>
                  <td className="p-3 text-gray-300">{lead.funnels?.title}</td>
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
                      onClick={() => setSelectedLead(lead)}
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
            <ThemeCard className="max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-xl font-bold text-white mb-4">Lead Details</h2>
              <div className="space-y-2">
                <p className="text-gray-300"><strong className="text-purple-300">Name:</strong> {selectedLead.name}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Email:</strong> {selectedLead.email}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Phone:</strong> {selectedLead.phone}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Funnel:</strong> {selectedLead.funnels?.title}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Status:</strong> {selectedLead.status}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Tags:</strong> {selectedLead.tags?.join(', ') || 'None'}</p>
                <p className="text-gray-300"><strong className="text-purple-300">Notes:</strong></p>
                <textarea
                  className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200 placeholder-gray-500"
                  rows="3"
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
                
                {/* WhatsApp Section */}
                <div className="mt-4 pt-4 border-t border-purple-800/50">
                  <label className="block text-sm font-medium text-purple-300 mb-2">Send WhatsApp</label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200"
                  >
                    <option value="">Select template...</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <textarea
                    placeholder="Or type custom message..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    rows={3}
                    className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-200 placeholder-gray-500"
                  />
                  <Button 
                    onClick={() => sendWhatsApp(selectedLead.id, selectedTemplate, customMessage)}
                    disabled={sendingWhatsApp}
                    size="sm"
                    className="w-full bg-purple-600 text-white hover:bg-purple-700"
                  >
                    {sendingWhatsApp ? 'Sending...' : 'Send WhatsApp'}
                  </Button>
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