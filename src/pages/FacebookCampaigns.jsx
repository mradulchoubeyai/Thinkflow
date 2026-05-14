// src/pages/FacebookCampaigns.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { 
  Plus, Play, Pause, BarChart3, RefreshCw, Sparkles,
  DollarSign, Users, MousePointer, Target
} from 'lucide-react'
import { generateAdContent } from '../services/aiAdService'
import { createFBCampaign, createAdSet, createAdCreative, createAd, getPages, getAdAccounts, getCampaignInsights } from '../services/facebookService'

export default function FacebookCampaigns() {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [fbConnected, setFbConnected] = useState(false)
  const [fbConfig, setFbConfig] = useState(null)
  
  // Form state
  const [name, setName] = useState('')
  const [objective, setObjective] = useState('lead_generation')
  const [budget, setBudget] = useState('')
  const [headline, setHeadline] = useState('')
  const [primaryText, setPrimaryText] = useState('')
  const [description, setDescription] = useState('')
  const [cta, setCta] = useState('SIGN_UP')
  const [funnelUrl, setFunnelUrl] = useState('')
  const [funnels, setFunnels] = useState([])
  
  // AI generation
  const [aiPrompt, setAiPrompt] = useState('')
  const [generatingAI, setGeneratingAI] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    // Check FB connection
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from('profiles')
      .select('fb_connected, fb_access_token, fb_page_id, fb_ad_account_id')
      .eq('id', user?.id)
      .single()

    if (profile?.fb_connected) {
      setFbConnected(true)
      setFbConfig(profile)
    }

    // Get campaigns
    const { data: campaignData } = await supabase
      .from('fb_campaigns')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
    if (campaignData) setCampaigns(campaignData)

    // Get funnels for linking
    const { data: funnelData } = await supabase
      .from('funnels')
      .select('id, title, slug')
      .eq('user_id', user?.id)
    if (funnelData) setFunnels(funnelData)

    setLoading(false)
  }

  async function handleAIGenerate() {
    if (!aiPrompt.trim()) { alert('Describe your business'); return }
    setGeneratingAI(true)
    try {
      const ad = await generateAdContent(aiPrompt, objective)
      setHeadline(ad.headline || '')
      setPrimaryText(ad.primary_text || '')
      setDescription(ad.description || '')
      setCta(ad.call_to_action || 'SIGN_UP')
    } catch (err) {
      alert('AI generation failed: ' + err.message)
    }
    setGeneratingAI(false)
  }

  async function handleCreateCampaign(e) {
    e.preventDefault()
    if (!name || !budget || !headline) { alert('Please fill required fields'); return }
    
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()

    try {
      // Save campaign to DB
      const { data: campaign, error } = await supabase
        .from('fb_campaigns')
        .insert([{
          user_id: user.id,
          name,
          objective,
          status: 'draft',
          budget_daily: parseInt(budget),
          ad_creative: { headline, primary_text: primaryText, description, cta, funnel_url: funnelUrl }
        }])
        .select()
        .single()

      if (error) throw error

      // If FB is connected, create campaign on Facebook
      if (fbConnected && fbConfig) {
        // Create campaign on FB
        const fbCampaign = await createFBCampaign({
          accessToken: fbConfig.fb_access_token,
          adAccountId: fbConfig.fb_ad_account_id,
          name,
          objective: objective.toUpperCase(),
          budget: parseInt(budget)
        })

        if (fbCampaign.id) {
          // Create ad set
          const adSet = await createAdSet({
            accessToken: fbConfig.fb_access_token,
            adAccountId: fbConfig.fb_ad_account_id,
            campaignId: fbCampaign.id,
            name: `${name} - Ad Set`,
            budget: parseInt(budget)
          })

          if (adSet.id) {
            // Create creative
            const creative = await createAdCreative({
              accessToken: fbConfig.fb_access_token,
              adAccountId: fbConfig.fb_ad_account_id,
              name: `${name} - Creative`,
              pageId: fbConfig.fb_page_id,
              headline,
              description,
              message: primaryText,
              link: funnelUrl || 'https://thinkora.com'
            })

            if (creative.id) {
              // Create ad
              const ad = await createAd({
                accessToken: fbConfig.fb_access_token,
                adAccountId: fbConfig.fb_ad_account_id,
                adsetId: adSet.id,
                creativeId: creative.id,
                name: `${name} - Ad`
              })

              // Update campaign with FB IDs
              await supabase.from('fb_campaigns').update({
                fb_campaign_id: fbCampaign.id,
                fb_adset_id: adSet.id,
                fb_ad_id: ad.id,
                status: 'active'
              }).eq('id', campaign.id)
            }
          }
        }
      }

      alert('✅ Campaign created!')
      resetForm()
      fetchData()
    } catch (err) {
      alert('❌ Error: ' + err.message)
    }
    setSaving(false)
  }

  function resetForm() {
    setShowForm(false); setName(''); setObjective('lead_generation'); setBudget('')
    setHeadline(''); setPrimaryText(''); setDescription(''); setCta('SIGN_UP')
    setFunnelUrl(''); setAiPrompt('')
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>

  return (
    <SubscriptionGuard feature="ai">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div><h1 className="text-2xl font-bold text-white">Facebook Campaigns</h1><p className="text-purple-300 text-sm mt-1">Create and manage Facebook ad campaigns</p></div>
          <Button onClick={() => setShowForm(!showForm)} className="bg-purple-600 text-white hover:bg-purple-700"><Plus className="w-4 h-4 mr-2" />{showForm ? 'Cancel' : 'New Campaign'}</Button>
        </div>

        {/* FB Connection Status */}
        {!fbConnected && (
          <div className="mb-6 p-4 bg-blue-900/20 rounded-xl border border-blue-800/50 flex items-center gap-3">
            <Target className="w-5 h-5 text-blue-400" />
            <div className="text-sm"><p className="text-blue-300 font-medium">Connect your Facebook account</p><p className="text-blue-400/70 text-xs">Go to Settings → Integrations to connect your Meta account for live campaigns</p></div>
          </div>
        )}

        {/* Create Campaign Form */}
        {showForm && (
          <form onSubmit={handleCreateCampaign} className="mb-6 p-6 bg-purple-900/30 rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white text-lg mb-4">Create Campaign</h2>

            {/* AI Generator */}
            <div className="mb-4 p-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl border border-purple-700">
              <div className="flex items-center gap-2 mb-3"><Sparkles className="w-5 h-5 text-yellow-400" /><span className="text-white font-medium text-sm">AI Ad Generator</span></div>
              <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Describe your offer: e.g., '50% off on all wedding photography packages in Delhi. Limited time Diwali offer.'" rows={2} className="w-full bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none resize-none mb-2" />
              <Button type="button" onClick={handleAIGenerate} disabled={generatingAI || !aiPrompt} size="sm" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white">{generatingAI ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}Generate Ad Content</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm text-purple-300 mb-1">Campaign Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Diwali Special Offer" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white" required /></div>
              <div><label className="block text-sm text-purple-300 mb-1">Daily Budget (₹)</label><input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="500" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white" required /></div>
              <div><label className="block text-sm text-purple-300 mb-1">Headline</label><input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="50% Off Wedding Photography!" maxLength={40} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white" required /><span className="text-xs text-gray-500">{headline.length}/40</span></div>
              <div><label className="block text-sm text-purple-300 mb-1">Description</label><input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Book now for Diwali special" maxLength={30} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white" /></div>
              <div className="md:col-span-2"><label className="block text-sm text-purple-300 mb-1">Primary Text</label><textarea value={primaryText} onChange={(e) => setPrimaryText(e.target.value)} placeholder="Ad copy that people will read..." rows={3} maxLength={125} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white resize-none" /><span className="text-xs text-gray-500">{primaryText.length}/125</span></div>
              <div><label className="block text-sm text-purple-300 mb-1">Link to Funnel</label><select value={funnelUrl} onChange={(e) => setFunnelUrl(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white"><option value="">Select funnel...</option>{funnels.map(f => <option key={f.id} value={`${window.location.origin}/funnel/${f.slug}`}>{f.title}</option>)}</select></div>
            </div>
            <div className="flex gap-3 mt-6"><Button type="submit" disabled={saving} className="bg-purple-600 text-white">{saving ? 'Creating...' : 'Create Campaign'}</Button></div>
          </form>
        )}

        {/* Campaign List */}
        <div className="space-y-3">
          {campaigns.length === 0 ? (
            <ThemeCard><div className="text-center py-12"><Target className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-gray-400">No campaigns yet</p></div></ThemeCard>
          ) : (
            campaigns.map(campaign => (
              <ThemeCard key={campaign.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold">{campaign.name}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />₹{campaign.budget_daily}/day</span>
                      <span className="flex items-center gap-1"><MousePointer className="w-3 h-3" />{campaign.clicks || 0} clicks</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{campaign.leads_generated || 0} leads</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    campaign.status === 'active' ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'
                  }`}>{campaign.status}</span>
                </div>
              </ThemeCard>
            ))
          )}
        </div>
      </div>
    </SubscriptionGuard>
  )
}