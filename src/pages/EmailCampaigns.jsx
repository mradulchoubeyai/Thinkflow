import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { sendEmail, createCampaignEmail } from '../services/emailService'
import { tw } from '../theme'
import ThemeCard from '../components/ui/ThemeCard'  

export default function EmailCampaigns() {
  const [campaigns, setCampaigns] = useState([])
  const [templates, setTemplates] = useState([])
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [customSubject, setCustomSubject] = useState('')
  const [customContent, setCustomContent] = useState('')
  const [selectedLeadIds, setSelectedLeadIds] = useState([])
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const [campaignsRes, templatesRes, leadsRes] = await Promise.all([
      supabase.from('email_campaigns').select('*, email_templates(name)').order('created_at', { ascending: false }),
      supabase.from('email_templates').select('id, name, subject, content'),
      supabase.from('leads').select('id, name, email')
    ])
    if (!campaignsRes.error) setCampaigns(campaignsRes.data)
    if (!templatesRes.error) setTemplates(templatesRes.data)
    if (!leadsRes.error) setLeads(leadsRes.data)
    setLoading(false)
  }

  async function handleSendCampaign() {
    if (!name) {
      alert('Please enter campaign name')
      return
    }
    if (selectedLeadIds.length === 0) {
      alert('Please select at least one lead')
      return
    }

    setSending(true)

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please log in')
      setSending(false)
      return
    }

    // Get selected leads with their full data
    const selectedLeads = leads.filter(lead => selectedLeadIds.includes(lead.id))
    
    // Filter out leads without email
    const validLeads = selectedLeads.filter(lead => lead.email && lead.email.includes('@'))
    
    if (validLeads.length === 0) {
      alert('No valid leads with email addresses selected')
      setSending(false)
      return
    }

    // Get template content if selected
    let subject = customSubject
    let content = customContent
    if (selectedTemplate) {
      const template = templates.find(t => t.id === selectedTemplate)
      if (template) {
        subject = template.subject
        content = template.content
      }
    }

    if (!subject || !content) {
      alert('Please provide subject and content (either from template or custom)')
      setSending(false)
      return
    }

    // Create campaign record
    const { data: campaign, error: campaignError } = await supabase
      .from('email_campaigns')
      .insert([{
        name,
        template_id: selectedTemplate || null,
        subject,
        content,
        user_id: user.id,
        status: 'sent',
        sent_at: new Date().toISOString()
      }])
      .select()
      .single()

    if (campaignError) {
      alert('Error creating campaign: ' + campaignError.message)
      setSending(false)
      return
    }

    // Send emails to valid leads
    let successCount = 0
    let failCount = 0

    for (const lead of validLeads) {
      console.log('Sending to:', lead.email, lead.name)
      
      const result = await sendEmail({
        to: lead.email,
        subject: subject,
        html: createCampaignEmail({
          subject: subject,
          content: content,
          recipientName: lead.name,
          siteUrl: window.location.origin,
        }),
      })

      // Log email in database
      await supabase.from('email_logs').insert({
        user_id: user.id,
        campaign_id: campaign.id,
        lead_id: lead.id,
        email: lead.email,
        subject: subject,
        status: result.success ? 'sent' : 'failed',
        sent_at: new Date().toISOString()
      })

      if (result.success) successCount++
      else failCount++
    }

    alert(`Campaign "${name}" sent! ✅ Success: ${successCount}, ❌ Failed: ${failCount}`)
    resetForm()
    fetchData()
    setSending(false)
  }

  function resetForm() {
    setShowForm(false)
    setName('')
    setSelectedTemplate('')
    setCustomSubject('')
    setCustomContent('')
    setSelectedLeadIds([])
  }

  function toggleLead(leadId) {
    setSelectedLeadIds(prev =>
      prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
    )
  }

  if (loading) return <div className="p-8 text-center text-gray-600">Loading...</div>

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Email Campaigns</h1>
        <Button onClick={() => setShowForm(!showForm)} className="bg-gray-800 text-white">
          {showForm ? 'Cancel' : 'New Campaign'}
        </Button>
      </div>

      {showForm && (
        <div className="mb-6 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Create Campaign</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Campaign Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              required
            />
            
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="">Use custom content (no template)</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Subject (or leave blank to use template)"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
            
            <textarea
              placeholder="Email content (HTML supported)"
              value={customContent}
              onChange={(e) => setCustomContent(e.target.value)}
              rows={6}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 font-mono text-sm"
            />

            <div className="border rounded-lg p-3">
              <p className="font-medium mb-2">Select Leads ({selectedLeadIds.length} selected)</p>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {leads.map(lead => (
                  <label key={lead.id} className="flex items-center gap-2 p-1 hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedLeadIds.includes(lead.id)}
                      onChange={() => toggleLead(lead.id)}
                    />
                    <span className="text-sm">{lead.name || 'No name'} - {lead.email || 'No email'}</span>
                  </label>
                ))}
                {leads.length === 0 && (
                  <p className="text-gray-500 text-sm">No leads found. Create some leads first.</p>
                )}
              </div>
            </div>

            <Button onClick={handleSendCampaign} disabled={sending} className="bg-gray-800 text-white">
              {sending ? 'Sending...' : 'Send Campaign'}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-800">{campaign.name}</h3>
                <p className="text-sm text-gray-600">Subject: {campaign.subject}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Sent: {campaign.sent_at ? new Date(campaign.sent_at).toLocaleString() : 'Draft'}
                </p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                campaign.status === 'sent' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}>
                {campaign.status}
              </span>
            </div>
          </div>
        ))}
        {campaigns.length === 0 && !showForm && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">No campaigns yet. Create your first!</p>
          </div>
        )}
      </div>
    </div>
  )
}