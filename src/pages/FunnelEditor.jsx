// src/pages/FunnelEditor.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  Eye, Save, ArrowLeft, Globe, Code, RefreshCw,
  Copy, Check, Share2, ExternalLink, BarChart3,
  Edit3, Smartphone, Monitor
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
  const [copied, setCopied] = useState(false)
  const [previewMode, setPreviewMode] = useState('desktop')

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    setLoading(true)
    const { data, error } = await supabase.from('funnels').select('*').eq('id', id).single()
    if (!error && data) {
      setFunnel(data)
      setTitle(data.title)
      setSlug(data.slug)
      setContent(JSON.stringify(data.content, null, 2))
    }
    setLoading(false)
  }

  async function handleSave() {
    setSaving(true)
    setSaveMessage('')
    let parsedContent
    try {
      parsedContent = JSON.parse(content)
    } catch (e) {
      setSaveMessage('❌ Invalid JSON. Fix syntax errors before saving.')
      setSaving(false)
      return
    }

    const { error } = await supabase.from('funnels').update({
      title, slug, content: parsedContent
    }).eq('id', id)

    if (error) {
      setSaveMessage('❌ Error: ' + error.message)
    } else {
      setSaveMessage('✅ Funnel saved successfully!')
    }
    setSaving(false)
    setTimeout(() => setSaveMessage(''), 3000)
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function shareFunnel() {
    const text = `Check out ${title} - ${funnelUrl}`
    if (navigator.share) {
      navigator.share({ title, text, url: funnelUrl })
    } else {
      copyToClipboard(funnelUrl)
      setSaveMessage('✅ Link copied to clipboard!')
      setTimeout(() => setSaveMessage(''), 3000)
    }
  }

  const funnelUrl = `${window.location.origin}/funnel/${slug}`
  const isAIGenerated = funnel?.content?.html && !funnel?.content?.blocks

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>
  if (!funnel) return <div className="text-center py-20"><p className="text-white text-lg">Funnel not found</p><Link to="/funnels" className="text-purple-400 hover:underline mt-2 inline-block">← Back to Funnels</Link></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link to="/funnels" className="text-purple-400 hover:text-purple-300 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back</Link>
          <h1 className="text-2xl font-bold text-white">Edit Funnel</h1>
        </div>
        <div className="flex gap-2">
          {/* Share Button */}
          <Button variant="outline" onClick={shareFunnel} className="border-purple-600 text-purple-300 hover:bg-purple-800">
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
          {/* Preview */}
          <a href={funnelUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800">
              <Eye className="w-4 h-4 mr-2" /> Preview
            </Button>
          </a>
          {/* Edit Visual */}
          <Link to={`/funnels/${id}/simple-edit`}>
            <Button variant="outline" className="border-green-600 text-green-300 hover:bg-green-800">
              <Edit3 className="w-4 h-4 mr-2" /> Visual Editor
            </Button>
          </Link>
          <Button onClick={handleSave} disabled={saving} className="bg-purple-600 text-white hover:bg-purple-700">
            <Save className="w-4 h-4 mr-2" />{saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {saveMessage && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${saveMessage.startsWith('✅') ? 'bg-green-900/30 border border-green-700 text-green-300' : 'bg-red-900/30 border border-red-700 text-red-300'}`}>
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4">📝 Funnel Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-purple-300 mb-1">Funnel Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} 
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm text-purple-300 mb-1">URL Slug</label>
                <input type="text" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} 
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
            </div>

            {/* Live URL */}
            <div className="mt-4 p-3 bg-gray-800/50 rounded-lg space-y-2">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Live URL</p>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  <a href={funnelUrl} target="_blank" rel="noopener noreferrer" className="text-purple-400 text-sm hover:underline truncate">{funnelUrl}</a>
                </div>
                <button onClick={() => copyToClipboard(funnelUrl)} className="text-gray-400 hover:text-white flex-shrink-0 flex items-center gap-1 text-xs">
                  {copied ? <><Check className="w-3 h-3 text-green-400" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                </button>
              </div>
            </div>
          </ThemeCard>

          {/* Content Editor */}
          <ThemeCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2"><Code className="w-4 h-4 text-purple-400" /> Content (JSON)</h3>
              {isAIGenerated && (
                <span className="text-xs text-yellow-400 bg-yellow-900/30 px-2 py-1 rounded-full">🤖 AI Generated</span>
              )}
            </div>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={16}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 font-mono text-sm text-green-400 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              spellCheck={false} />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">Direct JSON editing for advanced users. Use Visual Editor for drag & drop.</p>
            </div>
          </ThemeCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Funnel Stats */}
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-purple-400" /> Funnel Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Status</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${funnel.published ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'}`}>
                  {funnel.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Created</span>
                <span className="text-white text-xs">{new Date(funnel.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Last Updated</span>
                <span className="text-white text-xs">{funnel.updated_at ? new Date(funnel.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Content Type</span>
                <span className="text-white text-xs">{isAIGenerated ? 'AI HTML' : funnel?.content?.blocks ? 'Blocks' : 'JSON'}</span>
              </div>
            </div>
          </ThemeCard>

          {/* Quick Actions */}
          <ThemeCard>
            <h3 className="text-white font-semibold mb-4">⚡ Quick Actions</h3>
            <div className="space-y-2">
              <a href={funnelUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300">
                <ExternalLink className="w-4 h-4 text-purple-400" /> Open live funnel
              </a>
              <Link to={`/funnels/${id}/simple-edit`} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300">
                <Edit3 className="w-4 h-4 text-green-400" /> Open Visual Editor
              </Link>
              <Link to={`/leads`} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition text-sm text-gray-300">
                <BarChart3 className="w-4 h-4 text-blue-400" /> View Leads from this funnel
              </Link>
            </div>
          </ThemeCard>

          {/* Help Card */}
          <ThemeCard className="bg-gradient-to-br from-purple-900/30 to-violet-900/30 border-purple-700/50">
            <h3 className="text-white font-semibold mb-2">💡 Pro Tip</h3>
            <p className="text-purple-300 text-xs leading-relaxed">
              Share your funnel URL on social media, email campaigns, or WhatsApp to start capturing leads. Each submission appears in your Leads dashboard.
            </p>
          </ThemeCard>
        </div>
      </div>
    </div>
  )
}