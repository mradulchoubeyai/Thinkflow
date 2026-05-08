import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Sparkles } from 'lucide-react'
import { generateFunnelPage } from '../services/aiFunnelBuilder'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function CreateFunnel() {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)
  const [aiDescription, setAiDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedHtml, setGeneratedHtml] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [selectedStyle, setSelectedStyle] = useState('modern')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function isValidSlug(value) {
    return /^[a-z0-9-]+$/.test(value)
  }

  async function handleGenerateAI() {
    if (!aiDescription) {
      alert('Please describe your business')
      return
    }
    
    setGenerating(true)
    setError('')
    console.log('Starting AI generation for:', aiDescription)
    console.log('Selected style:', selectedStyle)
    console.log('API Key present:', !!import.meta.env.VITE_GROQ_API_KEY)
    
    try {
      const html = await generateFunnelPage(aiDescription, selectedStyle)
      
      console.log('Received HTML length:', html?.length)
      
      if (html && html.length > 100) {
        setGeneratedHtml(html)
        setShowPreview(true)
        alert('✨ AI funnel page generated successfully!')
      } else {
        throw new Error('Received empty or invalid HTML')
      }
    } catch (err) {
      console.error('Generation error:', err)
      setError(err.message)
      alert('AI generation failed: ' + err.message)
    }
    
    setGenerating(false)
  }

  async function handleSave() {
    if (!title || !slug) {
      alert('Please enter a funnel name and slug')
      return
    }
    
    if (!isValidSlug(slug)) {
      alert('Slug can only contain lowercase letters, numbers, and hyphens')
      return
    }
    
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please log in')
      setLoading(false)
      return
    }

    // Check funnel limit before creating
    const { data: subData } = await supabase
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
    
    const planName = subData?.plan_name || 'free'
    const limits = {
      free: 1,
      starter: 5,
      professional: 50,
      enterprise: Infinity
    }
    const limit = limits[planName]
    
    const { count } = await supabase
      .from('funnels')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    
    if ((count || 0) >= limit) {
      alert(`You've reached your funnel limit (${limit}). Upgrade to create more funnels.`)
      setLoading(false)
      return
    }

    const { error } = await supabase.from('funnels').insert({
      title,
      slug,
      content: { html: generatedHtml },
      user_id: user.id,
      published: true
    })

    if (error) {
      alert('Error: ' + error.message)
    } else {
      navigate(`/funnel/${slug}`)
    }
    setLoading(false)
  }

  const styleOptions = [
    { id: 'modern', name: 'Modern', color: 'from-gray-700 to-gray-800' },
    { id: 'elegant', name: 'Elegant', color: 'from-amber-800/60 to-gray-800/80' },
    { id: 'bold', name: 'Bold', color: 'from-gray-800 to-gray-900' },
    { id: 'minimal', name: 'Minimal', color: 'from-gray-600 to-gray-700' }
  ]

  return (
    <SubscriptionGuard feature="ai">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">Create New Funnel</h1>

        {/* AI Generator Card */}
        <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-700 p-6 mb-6">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-300" />
            Generate Complete Funnel Page with AI
          </h2>
          <p className="text-sm text-gray-400 mt-1">Describe your business and AI will create a beautiful, ready-to-use landing page.</p>
          
          {/* Style Selector */}
          <div className="mt-4">
            <label className="text-sm font-medium text-gray-300 mb-2 block">Choose a Style:</label>
            <div className="flex flex-wrap gap-3">
              {styleOptions.map(style => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    selectedStyle === style.id 
                      ? `bg-gradient-to-r ${style.color} text-white ring-2 ring-offset-1 ring-gray-500` 
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          <textarea
            placeholder="e.g., I sell handmade candles for relaxation and stress relief..."
            value={aiDescription}
            onChange={(e) => setAiDescription(e.target.value)}
            rows={3}
            className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-2 mt-3 focus:outline-none focus:ring-2 focus:ring-gray-600 text-white placeholder-gray-500"
          />
          
          <Button
            onClick={handleGenerateAI}
            disabled={generating}
            className="mt-3 bg-gradient-to-r from-gray-700 to-gray-800 text-white hover:from-gray-600 hover:to-gray-700"
          >
            {generating ? 'Generating...' : 'Generate Funnel Page'}
          </Button>
          
          {error && (
            <p className="text-red-400 text-sm mt-2">Error: {error}</p>
          )}
        </div>

        {/* Preview Section */}
        {showPreview && generatedHtml && (
          <div className="mb-6">
            <h2 className="font-semibold text-white mb-3">Preview Your Funnel</h2>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-xl">
              <iframe
                srcDoc={generatedHtml}
                className="w-full h-[500px] border-0"
                title="Funnel Preview"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />
            </div>
            <div className="flex gap-3 mt-4">
              <Button onClick={handleSave} disabled={loading} className="bg-gradient-to-r from-gray-700 to-gray-800 text-white hover:from-gray-600 hover:to-gray-700">
                {loading ? 'Saving...' : 'Save & Publish'}
              </Button>
              <Button variant="outline" onClick={() => setShowPreview(false)} className="border-gray-600 text-gray-300 hover:bg-gray-800">
                Regenerate
              </Button>
            </div>
          </div>
        )}

        {/* Manual Form Fields */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5">
            <label className="block text-sm font-medium text-gray-300 mb-1">Funnel Name</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-600 text-white placeholder-gray-500"
              required
            />
          </div>
          <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5">
            <label className="block text-sm font-medium text-gray-300 mb-1">Slug (URL)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-600 text-white placeholder-gray-500"
              required
              placeholder="my-funnel"
            />
            <p className="text-xs text-gray-500 mt-1">Only lowercase letters, numbers, hyphens. Will be: /funnel/{slug || 'your-slug'}</p>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}