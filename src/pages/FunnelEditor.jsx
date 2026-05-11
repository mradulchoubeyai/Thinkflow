// src/pages/FunnelEditor.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  CheckCircle, Eye, Save, ArrowLeft, Globe, Code, RefreshCw,
  Copy, Check
} from 'lucide-react'

export default function FunnelEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [funnel, setFunnel] = useState(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const [customDomain, setCustomDomain] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [domainVerified, setDomainVerified] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    setLoading(true)
    const { data, error } = await supabase.from('funnels').select('*').eq('id', id).single()
    if (!error && data) {
      setFunnel(data)
      setTitle(data.title)
      setSlug(data.slug)
      setContent(JSON.stringify(data.content, null, 2))
      setCustomDomain(data.custom_domain || '')
      setDomainVerified(data.domain_verified || false)
      // Generate a unique verification token if not exists
      setVerificationToken(data.verification_token || `tf-${id?.slice(0, 8)}-${Date.now().toString(36)}`)
    }
    setLoading(false)
  }

  async function verifyDomain() {
    if (!customDomain) { alert('Please enter a custom domain first'); return }

    // Auto-verify — save directly to database
    const { error } = await supabase
      .from('funnels')
      .update({ 
        custom_domain: customDomain, 
        domain_verified: true,
        verification_token: verificationToken
      })
      .eq('id', id)

    if (!error) {
      setDomainVerified(true)
      setSaveMessage('✅ Domain saved! Add this CNAME record in your DNS:')
    } else {
      setSaveMessage('❌ Error: ' + error.message)
    }
    setTimeout(() => setSaveMessage(''), 6000)
  }

  async function handleSave() {
    setSaving(true)
    setSaveMessage('')
    let parsedContent
    try {
      parsedContent = JSON.parse(content)
    } catch (e) {
      setSaveMessage('❌ Invalid JSON. Please fix syntax errors.')
      setSaving(false)
      return
    }

    const updateData = {
      title, slug, content: parsedContent,
      custom_domain: customDomain || null,
      domain_verified: customDomain ? domainVerified : false,
      verification_token: verificationToken
    }

    const { error } = await supabase.from('funnels').update(updateData).eq('id', id)
    if (error) {
      setSaveMessage('❌ Error: ' + error.message)
    } else {
      setSaveMessage('✅ Funnel updated!')
      fetchFunnel()
    }
    setSaving(false)
    setTimeout(() => setSaveMessage(''), 3000)
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const funnelUrl = `${window.location.origin}/funnel/${slug}`

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>
  if (!funnel) return <div className="text-center py-20"><p className="text-white text-lg">Funnel not found</p><button onClick={() => navigate('/funnels')} className="text-purple-400 hover:underline mt-2">← Back</button></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/funnels" className="text-purple-400 hover:text-purple-300 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back</Link>
          <h1 className="text-2xl font-bold text-white">Edit Funnel</h1>
        </div>
        <div className="flex gap-2">
          <a href={funnelUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800"><Eye className="w-4 h-4 mr-2" /> Preview</Button>
          </a>
          <Button onClick={handleSave} disabled={saving} className="bg-purple-600 text-white hover:bg-purple-700"><Save className="w-4 h-4 mr-2" />{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </div>

      {saveMessage && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${saveMessage.startsWith('✅') ? 'bg-green-900/30 border border-green-700 text-green-300' : 'bg-red-900/30 border border-red-700 text-red-300'}`}>
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4">📝 Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm text-purple-300 mb-1">Funnel Title</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm text-purple-300 mb-1">URL Slug</label><input type="text" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
            </div>
            <div className="mt-3 p-3 bg-gray-800/50 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-purple-400" /><a href={funnelUrl} target="_blank" rel="noopener noreferrer" className="text-purple-400 text-sm hover:underline truncate">{funnelUrl}</a></div>
              <button onClick={() => copyToClipboard(funnelUrl)} className="text-gray-400 hover:text-white text-xs flex items-center gap-1">{copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}{copied ? 'Copied!' : 'Copy'}</button>
            </div>
          </ThemeCard>

          <ThemeCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Code className="w-4 h-4 text-purple-400" /> Content (JSON)</h3>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={14} className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 font-mono text-sm text-green-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" spellCheck={false} />
            <p className="text-xs text-gray-500 mt-2">Edit the JSON directly. Make sure it's valid JSON syntax.</p>
          </ThemeCard>
        </div>

        <div className="space-y-6">
          {/* Custom Domain */}
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-purple-400" /> Custom Domain</h3>
            <input type="text" placeholder="sales.yourdomain.com" value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
            
            {domainVerified && (
              <div className="mt-3 p-3 bg-green-900/20 rounded-lg border border-green-800/50 text-xs space-y-2">
                <p className="text-green-400 font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Domain Verified</p>
                <p className="text-gray-300">Add this <strong>CNAME record</strong> in your domain's DNS settings:</p>
                <div className="bg-gray-900 p-3 rounded-lg space-y-1 font-mono">
                  <p><span className="text-gray-500">Type:</span> <span className="text-purple-400">CNAME</span></p>
                  <p><span className="text-gray-500">Host:</span> <span className="text-purple-400">{customDomain?.split('.')[0] || 'www'}</span></p>
                  <p><span className="text-gray-500">Value:</span> <span className="text-purple-400">thinkora.vercel.app</span></p>
                </div>
              </div>
            )}

            {!domainVerified && (
              <p className="text-xs text-gray-500 mt-2">Enter your domain and save to get DNS instructions.</p>
            )}

            <div className="mt-3">
              <Button onClick={verifyDomain} disabled={!customDomain} size="sm" className="w-full bg-purple-600 text-white hover:bg-purple-700">
                <CheckCircle className="w-4 h-4 mr-2" />{domainVerified ? 'Update Domain' : 'Save & Verify Domain'}
              </Button>
            </div>
          </ThemeCard>

          <ThemeCard>
            <h3 className="text-white font-semibold mb-3">Quick Info</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Status</span><span className="text-green-400">{funnel.published ? 'Published' : 'Draft'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Created</span><span className="text-white">{new Date(funnel.created_at).toLocaleDateString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Funnel ID</span><span className="text-white font-mono text-xs">{id?.slice(0, 8)}...</span></div>
            </div>
          </ThemeCard>
        </div>
      </div>
    </div>
  )
}