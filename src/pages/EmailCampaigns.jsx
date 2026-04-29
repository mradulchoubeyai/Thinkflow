import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'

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
  const [selectedLeads, setSelectedLeads] = useState([])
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
    if (selectedLeads.length === 0) {
      alert('Please select at least one lead')
      return
    }

    setSending(true)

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

    // Create campaign
    const { data: campaign, error: campaignError } = await supabase
      .from('email_campaigns')
      .insert([{
        name,
        template_id: selectedTemplate || null,
        subject,
        content,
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

    // Create email logs for each lead
    const { data: { user } } = await supabase.auth.getUser()
    const logs = selectedLeads.map(lead => ({
      user_id: user?.id,
      campaign_id: campaign.id,
      lead_id: lead.id,
      email: lead.email,
      subject,
      status: 'sent',
      sent_at: new Date().toISOString()
    }))

    const { error: logsError } = await supabase
      .from('email_logs')
      .insert(logs)

    if (logsError) {
      alert('Error saving logs: ' + logsError.message)
    } else {
      alert(`Campaign sent to ${selectedLeads.length} leads!`)
      resetForm()
      fetchData()
    }
    setSending(false)
  }

  function resetForm() {
    setShowForm(false)
    setName('')
    setSelectedTemplate('')
    setCustomSubject('')
    setCustomContent('')
    setSelectedLeads([])
  }

  function toggleLead(leadId) {
    setSelectedLeads(prev =>
      prev.includes(leadId)
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    )
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Email Campaigns</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Campaign'}
        </Button>
      </div>

      {showForm && (
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <h2 className="font-semibold mb-3">Create Campaign</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Campaign Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
            
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full border rounded px-3 py-2"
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
              className="w-full border rounded px-3 py-2"
            />
            
            <textarea
              placeholder="Email content (or leave blank to use template)"
              value={customContent}
              onChange={(e) => setCustomContent(e.target.value)}
              rows={6}
              className="w-full border rounded px-3 py-2 font-mono text-sm"
            />

            <div className="border rounded p-3">
              <p className="font-medium mb-2">Select Leads ({selectedLeads.length} selected)</p>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {leads.map(lead => (
                  <label key={lead.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedLeads.includes(lead.id)}
                      onChange={() => toggleLead(lead.id)}
                    />
                    <span>{lead.name || lead.email}</span>
                  </label>
                ))}
                {leads.length === 0 && (
                  <p className="text-gray-500">No leads found</p>
                )}
              </div>
            </div>

            <Button onClick={handleSendCampaign} disabled={sending}>
              {sending ? 'Sending...' : 'Send Campaign'}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{campaign.name}</h3>
                <p className="text-sm text-gray-600">
                  Subject: {campaign.subject}
                </p>
                <p className="text-xs text-gray-400">
                  Sent: {campaign.sent_at ? new Date(campaign.sent_at).toLocaleString() : 'Draft'}
                </p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                campaign.status === 'sent' ? 'bg-green-100 text-green-800' : 'bg-gray-100'
              }`}>
                {campaign.status}
              </span>
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <p className="text-center text-gray-500 py-8">No campaigns yet. Create your first!</p>
        )}
      </div>
    </div>
  )
}