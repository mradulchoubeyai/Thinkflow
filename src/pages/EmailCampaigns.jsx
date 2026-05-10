// src/pages/EmailCampaigns.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { sendEmail, createCampaignEmail } from '../services/emailService'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { Sparkles, Send, Mail, Users, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react'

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
  
  // AI states
  const [generatingAI, setGeneratingAI] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiType, setAiType] = useState('promotional')

  useEffect(() => { fetchData() }, [])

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

  async function checkEmailCredits() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    
    const { data: subData } = await supabase
      .from('subscriptions').select('plan_name').eq('user_id', user.id).eq('status', 'active').maybeSingle()
    
    const planLimits = { free: 50, starter: 250, professional: 1000, enterprise: Infinity }
    const limit = planLimits[subData?.plan_name || 'free']
    
    const startOfMonth = new Date(); startOfMonth.setDate(1); startOfMonth.setHours(0,0,0,0)
    const { count } = await supabase.from('email_logs').select('*', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', startOfMonth.toISOString())
    
    const remaining = limit - (count || 0)
    if (remaining <= 0) { alert(`No email credits left this month. Upgrade for more.`); return false }
    if (selectedLeadIds.length > remaining) { alert(`Only ${remaining} credits left. Select fewer leads.`); return false }
    return true
  }

  // AI Email Generator
  async function handleAIGenerate() {
    if (!aiPrompt.trim()) { alert('Describe what you want the email to be about'); return }
    setGeneratingAI(true)

    try {
      const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{
            role: 'user',
            content: `Write a ${aiType} marketing email based on this description: "${aiPrompt}"

Return ONLY a JSON object with this structure:
{
  "subject": "Email subject line here (max 60 chars)",
  "content": "Full HTML email body here. Use <h1>, <p>, <a> tags. Include a call to action button. Make it professional and conversion-focused."
}

The email should be well-formatted HTML, mobile-friendly, and ready to send. No markdown, no backticks - just the raw JSON.`
          }],
          temperature: 0.7, max_tokens: 1500,
        }),
      })

      const data = await response.json()
      const raw = data.choices[0]?.message?.content || ''
      
      // Parse JSON from response
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        setCustomSubject(parsed.subject || '')
        setCustomContent(parsed.content || '')
      }
    } catch (err) {
      console.error('AI generation failed:', err)
      alert('AI generation failed. Try again.')
    }
    setGeneratingAI(false)
  }

  async function handleSendCampaign() {
    if (!name) { alert('Please enter campaign name'); return }
    if (selectedLeadIds.length === 0) { alert('Select at least one lead'); return }
    if (!(await checkEmailCredits())) return

    setSending(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { alert('Please log in'); setSending(false); return }

    const validLeads = leads.filter(lead => selectedLeadIds.includes(lead.id) && lead.email?.includes('@'))
    if (validLeads.length === 0) { alert('No valid leads with email addresses'); setSending(false); return }

    let subject = customSubject, content = customContent
    if (selectedTemplate) {
      const template = templates.find(t => t.id === selectedTemplate)
      if (template) { subject = template.subject; content = template.content }
    }
    if (!subject || !content) { alert('Provide subject and content'); setSending(false); return }

    const { data: campaign, error: campaignError } = await supabase.from('email_campaigns').insert([{
      name, template_id: selectedTemplate || null, subject, content, user_id: user.id, status: 'sent', sent_at: new Date().toISOString()
    }]).select().single()

    if (campaignError) { alert('Error: ' + campaignError.message); setSending(false); return }

    let successCount = 0, failCount = 0
    for (const lead of validLeads) {
      const result = await sendEmail({
        to: lead.email,
        subject,
        html: createCampaignEmail({ subject, content, recipientName: lead.name, siteUrl: window.location.origin }),
      })
      await supabase.from('email_logs').insert({
        user_id: user.id, campaign_id: campaign.id, lead_id: lead.id,
        email: lead.email, subject, status: result.success ? 'sent' : 'failed', sent_at: new Date().toISOString()
      })
      if (result.success) successCount++; else failCount++
    }

    alert(`Campaign "${name}" sent! ✅ ${successCount} | ❌ ${failCount}`)
    resetForm(); fetchData(); setSending(false)
  }

  function resetForm() {
    setShowForm(false); setName(''); setSelectedTemplate(''); setCustomSubject('')
    setCustomContent(''); setSelectedLeadIds([]); setAiPrompt('')
  }

  const aiTypes = [
    { value: 'promotional', label: '📢 Promotional' },
    { value: 'welcome', label: '👋 Welcome' },
    { value: 'followup', label: '📞 Follow-up' },
    { value: 'newsletter', label: '📰 Newsletter' },
  ]

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>

  return (
    <SubscriptionGuard feature="emailCredits">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div><h1 className="text-2xl font-bold text-white">Email Campaigns</h1><p className="text-purple-300 text-sm mt-1">Create and send email campaigns to your leads</p></div>
          <Button onClick={() => setShowForm(!showForm)} className="bg-purple-600 text-white hover:bg-purple-700"><Mail className="w-4 h-4 mr-2" />{showForm ? 'Cancel' : 'New Campaign'}</Button>
        </div>

        {showForm && (
          <div className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white text-lg mb-4">Create Campaign</h2>
            
            {/* AI Generator */}
            <div className="mb-4 p-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl border border-purple-700">
              <div className="flex items-center gap-2 mb-3"><Sparkles className="w-5 h-5 text-yellow-400" /><span className="text-white font-medium text-sm">AI Email Writer</span></div>
              <div className="flex gap-2 mb-2">{aiTypes.map(t => <button key={t.value} type="button" onClick={() => setAiType(t.value)} className={`px-2 py-1 rounded text-xs ${aiType === t.value ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}>{t.label}</button>)}</div>
              <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Describe your email: e.g., 'Announce a 50% off Diwali sale on all courses for the next 48 hours'" rows={2} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none mb-2" />
              <Button onClick={handleAIGenerate} disabled={generatingAI || !aiPrompt} size="sm" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white">{generatingAI ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}{generatingAI ? 'Generating...' : 'Generate Email'}</Button>
            </div>

            <div className="space-y-4">
              <input type="text" placeholder="Campaign Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
              <select value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"><option value="">Use custom content</option>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
              <input type="text" placeholder="Subject line" value={customSubject} onChange={(e) => setCustomSubject(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              <textarea placeholder="HTML email content" value={customContent} onChange={(e) => setCustomContent(e.target.value)} rows={6} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm resize-none" />

              <div className="border border-purple-700 rounded-lg p-3 bg-purple-900/20">
                <p className="font-medium text-white mb-2 flex items-center gap-2"><Users className="w-4 h-4" />Select Leads ({selectedLeadIds.length} selected)</p>
                <div className="max-h-48 overflow-y-auto space-y-1">{leads.map(lead => <label key={lead.id} className="flex items-center gap-2 p-1 hover:bg-purple-800/30 rounded transition text-gray-300"><input type="checkbox" checked={selectedLeadIds.includes(lead.id)} onChange={() => setSelectedLeadIds(prev => prev.includes(lead.id) ? prev.filter(id => id !== lead.id) : [...prev, lead.id])} className="rounded border-purple-500 bg-gray-800" /><span className="text-sm">{lead.name || 'No name'} — {lead.email || 'No email'}</span></label>)}{leads.length === 0 && <p className="text-gray-400 text-sm">No leads found.</p>}</div>
              </div>

              <Button onClick={handleSendCampaign} disabled={sending} className="bg-purple-600 text-white hover:bg-purple-700 w-full"><Send className="w-4 h-4 mr-2" />{sending ? 'Sending...' : 'Send Campaign'}</Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {campaigns.map(campaign => (
            <ThemeCard key={campaign.id}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-white flex items-center gap-2"><Mail className="w-4 h-4 text-purple-400" />{campaign.name}</h3>
                  <p className="text-sm text-purple-300 mt-1">Subject: {campaign.subject}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{campaign.sent_at ? new Date(campaign.sent_at).toLocaleString('en-IN') : 'Draft'}</span>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${campaign.status === 'sent' ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'}`}>{campaign.status}</span>
              </div>
            </ThemeCard>
          ))}
          {campaigns.length === 0 && !showForm && (
            <div className="text-center py-16 bg-purple-900/20 rounded-xl border border-purple-800/50">
              <Mail className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-white text-lg font-medium mb-2">No campaigns yet</p>
              <p className="text-gray-400 text-sm mb-4">Create your first email campaign</p>
              <Button onClick={() => setShowForm(true)} className="bg-purple-600 text-white hover:bg-purple-700"><Plus className="w-4 h-4 mr-2" />New Campaign</Button>
            </div>
          )}
        </div>
      </div>
    </SubscriptionGuard>
  )
}