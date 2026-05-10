// src/pages/Leads.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { Sparkles, MessageCircle, Send, CheckCircle, XCircle, Square, CheckSquare, AlertCircle, ExternalLink, Download, FileText } from 'lucide-react'
import { generatePersonalizedMessage } from '../services/aiWhatsAppService'
import { sendWhatsAppMessage, sendBulkWhatsApp } from '../services/whatsappService'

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

  // Bulk send states
  const [bulkMode, setBulkMode] = useState(false)
  const [selectedLeads, setSelectedLeads] = useState([])
  const [bulkMessage, setBulkMessage] = useState('')
  const [bulkSending, setBulkSending] = useState(false)
  const [bulkProgress, setBulkProgress] = useState({ sent: 0, failed: 0, total: 0 })
  const [showBulkPanel, setShowBulkPanel] = useState(false)
  const [bulkMethod, setBulkMethod] = useState('click-to-chat')

  // Client's WhatsApp config
  const [clientWAConfig, setClientWAConfig] = useState(null)

  useEffect(() => {
    fetchLeads()
    fetchTemplates()
    fetchLeadLimit()
    loadClientWAConfig()
  }, [])

  async function loadClientWAConfig() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('whatsapp_api_token, whatsapp_phone_number_id, whatsapp_connected')
      .eq('id', user.id)
      .single()

    setClientWAConfig(data)
    if (data?.whatsapp_connected) {
      setBulkMethod('api')
    }
  }

  async function fetchLeads() {
    const { data, error } = await supabase
      .from('leads')
      .select('*, funnels(title)')
      .order('created_at', { ascending: false })
    if (!error) {
      setLeads(data || [])
      setLeadUsage(data?.length || 0)
    }
    setLoading(false)
  }

  async function fetchTemplates() {
    const { data } = await supabase
      .from('whatsapp_templates')
      .select('id, name, content')
      .order('created_at', { ascending: false })
    if (data) setTemplates(data)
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
    const limits = { free: 100, starter: 500, professional: 2000, enterprise: Infinity }
    setLeadLimit(limits[planName])
  }

  async function updateLeadStatus(id, newStatus) {
    const { error } = await supabase
      .from('leads')
      .update({ status: newStatus })
      .eq('id', id)
    if (!error) {
      setLeads(prev => prev.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead))
    }
  }

  async function updateLeadTags(id, tags) {
    const { error } = await supabase
      .from('leads')
      .update({ tags })
      .eq('id', id)
    if (!error) {
      setLeads(prev => prev.map(lead => lead.id === id ? { ...lead, tags } : lead))
    }
  }

  // ==================== CSV EXPORT ====================
  function exportToCSV() {
    const leadsToExport = filteredLeads.length > 0 ? filteredLeads : leads
    
    if (leadsToExport.length === 0) {
      alert('No leads to export')
      return
    }

    const headers = [
      'Name', 'Email', 'Phone', 'Funnel', 'Status', 'Tags',
      'UTM Source', 'UTM Medium', 'UTM Campaign', 'Notes', 'Date Created'
    ]
    
    const escapeCSV = (val) => `"${String(val || '').replace(/"/g, '""')}"`
    
    const rows = leadsToExport.map(lead => [
      escapeCSV(lead.name),
      escapeCSV(lead.email),
      `"${lead.phone || ''}"`,
      escapeCSV(lead.funnels?.title),
      escapeCSV(lead.status),
      escapeCSV((lead.tags || []).join('; ')),
      escapeCSV(lead.utm_source),
      escapeCSV(lead.utm_medium),
      escapeCSV(lead.utm_campaign),
      escapeCSV(lead.notes),
      escapeCSV(new Date(lead.created_at).toLocaleDateString('en-IN'))
    ])
    
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = `thinkora-leads-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    URL.revokeObjectURL(url)
  }

  // AI single message
  async function handleAIMessage() {
    if (!selectedLead) return
    setGeneratingAI(true)
    try {
      const message = await generatePersonalizedMessage(selectedLead, aiPurpose)
      setCustomMessage(message)
    } catch (error) {
      alert('AI generation failed. Please try again.')
    }
    setGeneratingAI(false)
  }

  // Send WhatsApp to single lead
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
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { alert('Please log in again'); setSendingWhatsApp(false); return }

      let finalMessage = message
      if (templateId) {
        const template = templates.find(t => t.id === templateId)
        if (template) finalMessage = template.content
      }
      finalMessage = finalMessage.replace(/\{\{name\}\}/g, lead.name || 'there')

      let sentViaApi = false
      if (clientWAConfig?.whatsapp_connected) {
        try {
          await sendWhatsAppMessage(
            lead.phone, finalMessage,
            clientWAConfig.whatsapp_api_token,
            clientWAConfig.whatsapp_phone_number_id
          )
          sentViaApi = true
        } catch (err) {
          console.log('API failed, falling back:', err.message)
        }
      }

      await supabase.from('whatsapp_messages').insert({
        user_id: user.id,
        lead_id: leadId,
        template_id: templateId || null,
        phone_number: lead.phone,
        message: finalMessage,
        status: 'sent',
        sent_at: new Date().toISOString(),
        method: sentViaApi ? 'api' : 'click-to-chat'
      })

      setSelectedTemplate('')
      setCustomMessage('')
      
      if (sentViaApi) {
        alert('✅ Message sent via WhatsApp API!')
      } else {
        window.open(`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(finalMessage)}`, '_blank')
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
    setSendingWhatsApp(false)
  }

  // ===== BULK FUNCTIONS =====
  function toggleBulkMode() {
    if (bulkMode) {
      setSelectedLeads([])
      setShowBulkPanel(false)
      setBulkProgress({ sent: 0, failed: 0, total: 0 })
    }
    setBulkMode(!bulkMode)
  }

  function toggleLeadSelection(leadId) {
    setSelectedLeads(prev =>
      prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
    )
  }

  function selectAllLeads() {
    const selectable = filteredLeads.filter(l => l.phone)
    setSelectedLeads(selectedLeads.length === selectable.length ? [] : selectable.map(l => l.id))
  }

  async function handleBulkSend() {
    if (selectedLeads.length === 0) return alert('Select at least one lead with a phone number')
    if (!bulkMessage.trim() && !selectedTemplate) return alert('Enter a message or select a template')

    setBulkSending(true)
    setShowBulkPanel(true)
    setBulkProgress({ sent: 0, failed: 0, total: selectedLeads.length })

    const { data: { user } } = await supabase.auth.getUser()
    const leadsToSend = leads.filter(l => selectedLeads.includes(l.id) && l.phone)
    let finalMessage = bulkMessage
    if (selectedTemplate) {
      const tpl = templates.find(t => t.id === selectedTemplate)
      if (tpl) finalMessage = tpl.content
    }

    if (bulkMethod === 'api' && clientWAConfig?.whatsapp_connected) {
      const results = await sendBulkWhatsApp(
        leadsToSend.map(l => ({ phone: l.phone, name: l.name })),
        finalMessage,
        clientWAConfig.whatsapp_api_token,
        clientWAConfig.whatsapp_phone_number_id,
        (progress) => setBulkProgress(progress)
      )

      for (const lead of leadsToSend) {
        const personalized = finalMessage.replace(/\{\{name\}\}/g, lead.name || 'there')
        await supabase.from('whatsapp_messages').insert({
          user_id: user.id, lead_id: lead.id, phone_number: lead.phone,
          message: personalized, status: 'sent', sent_at: new Date().toISOString(), method: 'api'
        })
      }
      alert(`✅ ${results.sent} sent via API, ${results.failed} failed`)
    } else {
      const BATCH = 10, MAX_TABS = 15
      for (let i = 0; i < leadsToSend.length; i += BATCH) {
        const batch = leadsToSend.slice(i, i + BATCH)
        for (let j = 0; j < batch.length; j++) {
          const lead = batch[j], idx = i + j
          const personalized = finalMessage.replace(/\{\{name\}\}/g, lead.name || 'there')
          try {
            await supabase.from('whatsapp_messages').insert({
              user_id: user.id, lead_id: lead.id, phone_number: lead.phone,
              message: personalized, status: 'sent', sent_at: new Date().toISOString(), method: 'click-to-chat'
            })
            setBulkProgress(prev => ({ ...prev, sent: prev.sent + 1 }))
          } catch { setBulkProgress(prev => ({ ...prev, failed: prev.failed + 1 })) }
          if (idx < MAX_TABS) setTimeout(() => {
            window.open(`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(personalized)}`, `wa_${lead.id}`)
          }, idx * 800)
        }
        if (i + BATCH < leadsToSend.length) await new Promise(r => setTimeout(r, 1000))
      }
      alert(leadsToSend.length > MAX_TABS 
        ? `✅ Messages logged! WhatsApp opened for first ${MAX_TABS} leads.` 
        : `✅ ${leadsToSend.length} messages sent!`)
    }

    setBulkSending(false)
    fetchLeads()
  }

  function openWhatsAppDirect(phone) {
    if (!phone) return
    window.open(`https://wa.me/${phone.replace(/\D/g, '')}`, '_blank')
  }

  const filteredLeads = leads.filter(lead => {
    const query = searchTerm.toLowerCase()
    const matchesSearch = !query || 
      lead.name?.toLowerCase().includes(query) ||
      lead.email?.toLowerCase().includes(query) ||
      lead.phone?.includes(query)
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
        {/* Header */}
        <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold text-white">Leads</h1>
          <div className="flex gap-2">
            <Button onClick={toggleBulkMode} className={`${bulkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}>
              <Send className="w-4 h-4 mr-2" />{bulkMode ? 'Cancel Bulk' : 'Bulk WhatsApp'}
            </Button>
            <Button onClick={exportToCSV} className="bg-purple-600 text-white hover:bg-purple-700">
              <Download className="w-4 h-4 mr-2" />Export CSV
            </Button>
          </div>
        </div>

        {/* Bulk Panel */}
        {bulkMode && (
          <div className="mb-4 p-4 bg-green-900/30 rounded-xl border border-green-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Send className="w-5 h-5 text-green-400" />Bulk WhatsApp — {selectedLeads.length} selected
              </h3>
              <div className="flex items-center gap-3">
                {clientWAConfig?.whatsapp_connected && (
                  <div className="flex bg-gray-800 rounded-lg p-0.5">
                    <button onClick={() => setBulkMethod('api')} className={`px-3 py-1 rounded text-xs ${bulkMethod === 'api' ? 'bg-green-600 text-white' : 'text-gray-400'}`}>API</button>
                    <button onClick={() => setBulkMethod('click-to-chat')} className={`px-3 py-1 rounded text-xs ${bulkMethod === 'click-to-chat' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>Click-to-Chat</button>
                  </div>
                )}
                <button onClick={selectAllLeads} className="text-sm text-green-400 hover:underline">
                  {selectedLeads.length === filteredLeads.filter(l => l.phone).length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>
            {clientWAConfig?.whatsapp_connected && bulkMethod === 'api' && (
              <p className="text-green-400 text-xs mb-2"><CheckCircle className="w-3 h-3 inline mr-1" />Sending via WhatsApp API</p>
            )}
            {!clientWAConfig?.whatsapp_connected && (
              <p className="text-yellow-400 text-xs mb-2"><AlertCircle className="w-3 h-3 inline mr-1" />Click-to-chat mode. <Link to="/settings" className="underline">Connect API</Link> for background sending.</p>
            )}
            <div className="flex gap-3">
              <select value={selectedTemplate} onChange={(e) => { setSelectedTemplate(e.target.value); if (e.target.value) { const t = templates.find(t => t.id === e.target.value); if (t) setBulkMessage(t.content) } }} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                <option value="">Select template...</option>
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input type="text" placeholder="Message (use {{name}} for name)" value={bulkMessage} onChange={(e) => setBulkMessage(e.target.value)} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm placeholder-gray-500" />
              <Button onClick={handleBulkSend} disabled={bulkSending || selectedLeads.length === 0 || !bulkMessage.trim()} className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 whitespace-nowrap">
                {bulkSending ? 'Sending...' : `Send to ${selectedLeads.length}`}
              </Button>
            </div>
            {showBulkPanel && bulkProgress.total > 0 && (
              <div className="mt-3">
                <div className="flex gap-4 text-sm mb-2">
                  <span className="text-green-400"><CheckCircle className="w-4 h-4 inline mr-1" />{bulkProgress.sent} sent</span>
                  {bulkProgress.failed > 0 && <span className="text-red-400"><XCircle className="w-4 h-4 inline mr-1" />{bulkProgress.failed} failed</span>}
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${((bulkProgress.sent + bulkProgress.failed) / bulkProgress.total) * 100}%` }} /></div>
              </div>
            )}
          </div>
        )}

        {/* Lead Usage Bar */}
        {leadLimit && leadLimit !== Infinity && (
          <div className="mb-6 p-4 bg-purple-900/30 rounded-xl border border-purple-800/50">
            <div className="flex justify-between text-sm text-purple-300 mb-2"><span>Lead Usage</span><span>{leadUsage} / {leadLimit}</span></div>
            <div className="w-full bg-gray-700 rounded-full h-2"><div className="bg-purple-600 h-2 rounded-full" style={{ width: `${getUsagePercentage()}%` }} /></div>
          </div>
        )}

        {/* Search & Filter */}
        <div className="flex gap-4 mb-6">
          <input type="text" placeholder="Search leads..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-200">
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="lost">Lost</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-purple-800/50 bg-purple-900/50">
                {bulkMode && <th className="p-3 w-10"><button onClick={selectAllLeads} className="text-purple-300 hover:text-white">{selectedLeads.length === filteredLeads.filter(l => l.phone).length && selectedLeads.length > 0 ? <CheckSquare className="w-5 h-5 text-green-400" /> : <Square className="w-5 h-5" />}</button></th>}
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
              {filteredLeads.map(lead => (
                <tr key={lead.id} className="border-b border-purple-800/30 hover:bg-purple-900/20 transition">
                  {bulkMode && <td className="p-3">{lead.phone ? <button onClick={() => toggleLeadSelection(lead.id)} className="text-purple-300 hover:text-white">{selectedLeads.includes(lead.id) ? <CheckSquare className="w-5 h-5 text-green-400" /> : <Square className="w-5 h-5" />}</button> : <span className="text-gray-600 text-xs">—</span>}</td>}
                  <td className="p-3 text-gray-200">{lead.name || '—'}</td>
                  <td className="p-3 text-gray-300 text-sm">{lead.email || '—'}</td>
                  <td className="p-3">{lead.phone ? <button onClick={() => openWhatsAppDirect(lead.phone)} className="text-green-400 hover:text-green-300 hover:underline flex items-center gap-1">{lead.phone}<ExternalLink className="w-3 h-3" /></button> : <span className="text-gray-500">—</span>}</td>
                  <td className="p-3 text-gray-300 text-sm">{lead.funnels?.title || '—'}</td>
                  <td className="p-3"><select value={lead.status} onChange={(e) => updateLeadStatus(lead.id, e.target.value)} className="bg-gray-800 border border-purple-700 rounded-md px-2 py-1 text-sm text-gray-200"><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="lost">Lost</option></select></td>
                  <td className="p-3"><input type="text" placeholder="Add tags" value={lead.tags?.join(', ') || ''} onChange={(e) => updateLeadTags(lead.id, e.target.value.split(',').map(t => t.trim()))} className="bg-gray-800 border border-purple-700 rounded-md px-2 py-1 text-sm w-32 text-gray-200 placeholder-gray-500" /></td>
                  <td className="p-3 text-gray-300 text-sm">{new Date(lead.created_at).toLocaleDateString()}</td>
                  <td className="p-3"><Button variant="outline" size="sm" onClick={() => { setSelectedLead(lead); setSelectedTemplate(''); setCustomMessage(''); setAiPurpose('introduction') }} className="border-purple-600 text-purple-300 hover:bg-purple-800">View</Button></td>
                </tr>
              ))}
              {filteredLeads.length === 0 && <tr><td colSpan={bulkMode ? 9 : 8} className="p-8 text-center text-gray-500">No leads found</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Lead Detail Modal - kept compact, same as before */}
        {selectedLead && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <ThemeCard className="max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-xl font-bold text-white mb-4">Lead Details</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-purple-400 mb-0.5">Name</p><p className="text-white">{selectedLead.name || '—'}</p></div>
                  <div><p className="text-xs text-purple-400 mb-0.5">Status</p><span className={`px-2 py-0.5 rounded-full text-xs ${selectedLead.status === 'new' ? 'bg-blue-900/50 text-blue-300' : selectedLead.status === 'contacted' ? 'bg-yellow-900/50 text-yellow-300' : selectedLead.status === 'qualified' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>{selectedLead.status}</span></div>
                  <div><p className="text-xs text-purple-400 mb-0.5">Email</p><p className="text-white text-sm">{selectedLead.email || '—'}</p></div>
                  <div><p className="text-xs text-purple-400 mb-0.5">Phone</p><p className="text-white">{selectedLead.phone || '—'}</p></div>
                </div>
                <div><p className="text-xs text-purple-400 mb-0.5">Funnel</p><p className="text-white text-sm">{selectedLead.funnels?.title || '—'}</p></div>
                <div><p className="text-xs text-purple-400 mb-0.5">Tags</p><div className="flex flex-wrap gap-1">{selectedLead.tags?.length > 0 ? selectedLead.tags.map((tag, i) => <span key={i} className="px-2 py-0.5 bg-purple-800/50 rounded-full text-xs text-purple-300">{tag}</span>) : <span className="text-gray-500 text-sm">No tags</span>}</div></div>
                <div><p className="text-xs text-purple-400 mb-0.5">Notes</p><textarea className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 resize-none" rows="2" placeholder="Add notes..." value={selectedLead.notes || ''} onChange={async (e) => { await supabase.from('leads').update({ notes: e.target.value }).eq('id', selectedLead.id); setSelectedLead({ ...selectedLead, notes: e.target.value }) }} /></div>
                
                {/* WhatsApp Section */}
                <div className="pt-4 border-t border-purple-800/50">
                  <label className="flex items-center gap-2 text-sm font-medium text-purple-300 mb-3"><MessageCircle className="w-4 h-4 text-green-400" />Send WhatsApp{clientWAConfig?.whatsapp_connected && <span className="text-green-400 text-xs"><CheckCircle className="w-3 h-3 inline mr-1" />API connected</span>}</label>
                  <div className="mb-3 p-3 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-lg border border-purple-700">
                    <div className="flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-yellow-400" /><span className="text-xs text-purple-300 font-medium">AI Writer</span></div>
                    <select value={aiPurpose} onChange={(e) => setAiPurpose(e.target.value)} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 text-sm text-gray-200"><option value="introduction">👋 Introduction</option><option value="followup">📞 Follow-up</option><option value="offer">🎉 Special Offer</option><option value="meeting">📅 Schedule Meeting</option><option value="nurture">💬 Nurture</option></select>
                    <Button onClick={handleAIMessage} disabled={generatingAI} size="sm" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white">{generatingAI ? 'Writing...' : 'Generate Message'}</Button>
                  </div>
                  <select value={selectedTemplate} onChange={(e) => { setSelectedTemplate(e.target.value); if (e.target.value) { const tpl = templates.find(t => t.id === e.target.value); if (tpl) setCustomMessage(tpl.content) } }} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-2 text-sm text-gray-200"><option value="">Select template...</option>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                  <textarea placeholder="Type message..." value={customMessage} onChange={(e) => setCustomMessage(e.target.value)} rows={4} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 mb-1 text-sm text-gray-200 placeholder-gray-500 resize-none" />
                  <p className="text-xs text-gray-500 mb-3">{customMessage.length}/250 chars</p>
                  <div className="flex gap-2">
                    <Button onClick={() => sendWhatsApp(selectedLead.id, selectedTemplate, customMessage)} disabled={sendingWhatsApp || !customMessage.trim()} size="sm" className="flex-1 bg-purple-600 text-white hover:bg-purple-700">{sendingWhatsApp ? 'Sending...' : (clientWAConfig?.whatsapp_connected ? 'Send via API' : 'Open WhatsApp')}</Button>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end"><Button onClick={() => setSelectedLead(null)} className="border-purple-600 text-purple-300 hover:bg-purple-800" variant="outline">Close</Button></div>
            </ThemeCard>
          </div>
        )}
      </div>
    </SubscriptionGuard>
  )
}