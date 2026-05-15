// src/pages/FunnelEditor.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  Eye, Save, ArrowLeft, Globe, Code, RefreshCw,
  Copy, Check, Share2, ExternalLink, BarChart3,
  Edit3, FileText
} from 'lucide-react'

export default function FunnelEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [funnel, setFunnel] = useState(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState('json')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    setLoading(true)
    const { data, error } = await supabase.from('funnels').select('*').eq('id', id).single()
    if (!error && data) {
      setFunnel(data)
      setTitle(data.title)
      setSlug(data.slug)
      
      // Smart content loading
      if (data.content?.html && typeof data.content.html === 'string' && data.content.html.trim().length > 100) {
        // AI-generated HTML content — show as HTML for editing
        setContent(data.content.html)
        setContentType('html')
      } else if (data.content?.design_html && data.content.design_html.trim().length > 100) {
        // Simple editor HTML
        setContent(data.content.design_html)
        setContentType('html')
      } else {
        // JSON blocks or other — show as JSON
        setContent(JSON.stringify(data.content, null, 2))
        setContentType('json')
      }
    }
    setLoading(false)
  }

  async function handleSave() {
    setSaving(true)
    setSaveMessage('')

    let contentToSave

    if (contentType === 'html') {
      // Save HTML content directly
      const existingContent = funnel?.content || {}
      contentToSave = {
        ...existingContent,
        html: content,
        design_html: content
      }
    } else {
      // Parse JSON
      try {
        contentToSave = JSON.parse(content)
      } catch (e) {
        setSaveMessage('❌ Invalid JSON. Fix syntax errors before saving.')
        setSaving(false)
        return
      }
    }

    const { error } = await supabase.from('funnels').update({
      title, slug, content: contentToSave
    }).eq('id', id)

    if (error) {
      setSaveMessage('❌ Error: ' + error.message)
    } else {
      setSaveMessage('✅ Funnel saved successfully!')
      fetchFunnel()
    }
    setSaving(false)
    setTimeout(() => setSaveMessage(''), 3000)
  }

  function toggleContentType() {
    if (contentType === 'html') {
      // Convert HTML to JSON wrapper for safe editing
      const wrapper = { html: content }
      setContent(JSON.stringify(wrapper, null, 2))
      setContentType('json')
    } else {
      // Try to extract HTML from JSON
      try {
        const parsed = JSON.parse(content)
        const html = parsed.html || parsed.design_html || content
        setContent(html)
        setContentType('html')
      } catch {
        setContentType('html')
      }
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function shareFunnel() {
    if (navigator.share) {
      navigator.share({ title, text: `Check out ${title}`, url: funnelUrl })
    } else {
      copyToClipboard(funnelUrl)
      setSaveMessage('✅ Link copied!')
      setTimeout(() => setSaveMessage(''), 2000)
    }
  }

  const funnelUrl = `${window.location.origin}/funnel/${slug}`
  const isAIGenerated = funnel?.content?.html && typeof funnel.content.html === 'string' && !funnel?.content?.blocks
  const isSimpleEditor = !!funnel?.content?.design_html

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>
  if (!funnel) return <div className="text-center py-20"><p className="text-white text-lg">Funnel not found</p><Link to="/funnels" className="text-purple-400 hover:underline mt-2 inline-block">← Back</Link></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link to="/funnels" className="text-purple-400 hover:text-purple-300 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back</Link>
          <h1 className="text-2xl font-bold text-white">Edit Funnel</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={shareFunnel} className="border-purple-600 text-purple-300 hover:bg-purple-800"><Share2 className="w-4 h-4 mr-2" /> Share</Button>
          <a href={funnelUrl} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800"><Eye className="w-4 h-4 mr-2" /> Preview</Button></a>
          <Link to={`/funnels/${id}/simple-edit`}><Button variant="outline" className="border-green-600 text-green-300 hover:bg-green-800"><Edit3 className="w-4 h-4 mr-2" /> Visual Editor</Button></Link>
          <Button onClick={handleSave} disabled={saving} className="bg-purple-600 text-white hover:bg-purple-700"><Save className="w-4 h-4 mr-2" />{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </div>

      {saveMessage && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${saveMessage.startsWith('✅') ? 'bg-green-900/30 border border-green-700 text-green-300' : 'bg-red-900/30 border border-red-700 text-red-300'}`}>{saveMessage}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4">📝 Funnel Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm text-purple-300 mb-1">Title</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm text-purple-300 mb-1">URL Slug</label><input type="text" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
            </div>
            <div className="mt-4 p-3 bg-gray-800/50 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0"><Globe className="w-4 h-4 text-purple-400 flex-shrink-0" /><a href={funnelUrl} target="_blank" rel="noopener noreferrer" className="text-purple-400 text-sm hover:underline truncate">{funnelUrl}</a></div>
              <button onClick={() => copyToClipboard(funnelUrl)} className="text-gray-400 hover:text-white flex-shrink-0 text-xs">{copied ? <><Check className="w-3 h-3 text-green-400" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}</button>
            </div>
          </ThemeCard>

          <ThemeCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                {contentType === 'html' ? <FileText className="w-4 h-4 text-green-400" /> : <Code className="w-4 h-4 text-purple-400" />}
                {contentType === 'html' ? 'Content (HTML)' : 'Content (JSON)'}
              </h3>
              <div className="flex items-center gap-2">
                {isAIGenerated && <span className="text-xs text-yellow-400 bg-yellow-900/30 px-2 py-1 rounded-full">🤖 AI Generated</span>}
                {isSimpleEditor && !isAIGenerated && <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded-full">✏️ Visual Editor</span>}
                <button onClick={toggleContentType} className="text-xs text-purple-400 hover:text-purple-300 underline">
                  Switch to {contentType === 'html' ? 'JSON' : 'HTML'} view
                </button>
              </div>
            </div>
            <textarea 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              rows={contentType === 'html' ? 20 : 16}
              className={`w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none ${
                contentType === 'html' ? 'font-sans text-gray-300' : 'font-mono text-green-400'
              }`}
              spellCheck={false} 
            />
            <p className="text-xs text-gray-500 mt-2">
              {contentType === 'html' 
                ? 'Editing raw HTML. Switch to Visual Editor for drag & drop.' 
                : 'Editing JSON. Use Visual Editor for a simpler drag & drop experience.'}
            </p>
          </ThemeCard>
        </div>

        <div className="space-y-6">
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-purple-400" /> Funnel Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Status</span><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${funnel.published ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'}`}>{funnel.published ? 'Published' : 'Draft'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Content Type</span><span className="text-white text-xs">{isAIGenerated ? 'AI Generated HTML' : isSimpleEditor ? 'Visual Editor' : 'JSON / Blocks'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Created</span><span className="text-white text-xs">{new Date(funnel.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
            </div>
          </ThemeCard>

          <ThemeCard>
            <h3 className="text-white font-semibold mb-4">⚡ Quick Actions</h3>
            <div className="space-y-2">
              <a href={funnelUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300"><ExternalLink className="w-4 h-4 text-purple-400" /> Open live funnel</a>
              <Link to={`/funnels/${id}/simple-edit`} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300"><Edit3 className="w-4 h-4 text-green-400" /> Visual Editor</Link>
              <Link to={`/leads`} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300"><BarChart3 className="w-4 h-4 text-blue-400" /> View Leads</Link>
            </div>
          </ThemeCard>

          <ThemeCard className="bg-gradient-to-br from-purple-900/30 to-violet-900/30 border-purple-700/50">
            <h3 className="text-white font-semibold mb-2">💡 Pro Tip</h3>
            <p className="text-purple-300 text-xs leading-relaxed">Share your funnel URL on social media, email campaigns, or WhatsApp to start capturing leads. Each submission appears in your Leads dashboard.</p>
          </ThemeCard>
        </div>
      </div>
    </div>
  )
}