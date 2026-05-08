import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { sendEmail, createCampaignEmail } from '../services/emailService'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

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

  // Check email credits before sending
  async function checkEmailCredits() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    
    // Get user's plan
    const { data: subData } = await supabase
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
    
    const planName = subData?.plan_name || 'free'
    const planLimits = {
      free: 50,
      starter: 250,
      professional: 1000,
      enterprise: Infinity
    }
    const limit = planLimits[planName]
    
    // Get current month's email usage
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    
    const { count } = await supabase
      .from('email_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', startOfMonth.toISOString())
    
    const remaining = limit - (count || 0)
    
    if (remaining <= 0) {
      alert(`You've used all your email credits for this month (${limit}/${limit}). Upgrade to Professional for more credits.`)
      return false
    }
    
    if (selectedLeadIds.length > remaining) {
      alert(`You only have ${remaining} email credits left this month. Please select fewer leads or upgrade.`)
      return false
    }
    
    return true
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

    // Check email credits first
    const hasCredits = await checkEmailCredits()
    if (!hasCredits) return

    setSending(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please log in')
      setSending(false)
      return
    }

    const selectedLeads = leads.filter(lead => selectedLeadIds.includes(lead.id))
    const validLeads = selectedLeads.filter(lead => lead.email && lead.email.includes('@'))
    
    if (validLeads.length === 0) {
      alert('No valid leads with email addresses selected')
      setSending(false)
      return
    }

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

    let successCount = 0
    let failCount = 0

    for (const lead of validLeads) {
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

  if (loading) return <div className="p-8 text-center text-purple-300">Loading campaigns...</div>

  return (
    <SubscriptionGuard feature="emailCredits">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Email Campaigns</h1>
          <Button onClick={() => setShowForm(!showForm)} className="bg-purple-600 text-white hover:bg-purple-700">
            {showForm ? 'Cancel' : 'New Campaign'}
          </Button>
        </div>

        {showForm && (
          <div className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white mb-4">Create Campaign</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Campaign Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              
              <textarea
                placeholder="Email content (HTML supported)"
                value={customContent}
                onChange={(e) => setCustomContent(e.target.value)}
                rows={6}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm"
              />

              <div className="border border-purple-700 rounded-lg p-3 bg-purple-900/20">
                <p className="font-medium text-white mb-2">Select Leads ({selectedLeadIds.length} selected)</p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {leads.map(lead => (
                    <label key={lead.id} className="flex items-center gap-2 p-1 hover:bg-purple-800/30 rounded transition text-gray-300">
                      <input
                        type="checkbox"
                        checked={selectedLeadIds.includes(lead.id)}
                        onChange={() => toggleLead(lead.id)}
                        className="rounded border-purple-500 bg-gray-800"
                      />
                      <span className="text-sm">{lead.name || 'No name'} - {lead.email || 'No email'}</span>
                    </label>
                  ))}
                  {leads.length === 0 && (
                    <p className="text-gray-400 text-sm">No leads found. Create some leads first.</p>
                  )}
                </div>
              </div>

              <Button onClick={handleSendCampaign} disabled={sending} className="bg-purple-600 text-white hover:bg-purple-700 w-full">
                {sending ? 'Sending...' : 'Send Campaign'}
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <ThemeCard key={campaign.id}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-white">{campaign.name}</h3>
                  <p className="text-sm text-purple-300">Subject: {campaign.subject}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Sent: {campaign.sent_at ? new Date(campaign.sent_at).toLocaleString() : 'Draft'}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  campaign.status === 'sent' ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'
                }`}>
                  {campaign.status}
                </span>
              </div>
            </ThemeCard>
          ))}
          {campaigns.length === 0 && !showForm && (
            <div className="text-center py-12 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
              <p className="text-purple-300">No campaigns yet. Create your first!</p>
            </div>
          )}
        </div>
      </div>
    </SubscriptionGuard>
  )
}