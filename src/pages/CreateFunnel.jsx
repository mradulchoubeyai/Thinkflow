import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Sparkles, Eye, RefreshCw, Save, ChevronDown } from 'lucide-react'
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
  const [showStyleDropdown, setShowStyleDropdown] = useState(false)
  const navigate = useNavigate()

  function isValidSlug(value) {
    return /^[a-z0-9-]+$/.test(value)
  }

  async function handleGenerateAI() {
    if (!aiDescription.trim()) {
      setError('Please describe your business first')
      return
    }
    
    if (aiDescription.trim().length < 10) {
      setError('Please provide a more detailed description (at least 10 characters)')
      return
    }
    
    setGenerating(true)
    setError('')
    setShowPreview(false)
    
    console.log('🎯 Starting AI generation...')
    console.log('📝 Description:', aiDescription)
    console.log('🎨 Style:', selectedStyle)
    
    try {
      const html = await generateFunnelPage(aiDescription, selectedStyle)
      
      console.log('📦 Received HTML length:', html?.length, 'chars')
      
      if (!html) {
        throw new Error('No HTML generated - received empty response')
      }
      
      if (html.length < 200) {
        console.warn('⚠️ Warning: Generated HTML seems short:', html.length, 'chars')
      }
      
      // Validate it's proper HTML
      if (!html.includes('<!DOCTYPE') && !html.includes('<html')) {
        throw new Error('Generated content is not valid HTML')
      }
      
      setGeneratedHtml(html)
      setShowPreview(true)
      
      // Auto-fill title from description if empty
      if (!title) {
        const autoTitle = aiDescription
          .split(' ')
          .slice(0, 5)
          .join(' ')
          .replace(/[^a-zA-Z0-9\s]/g, '')
        setTitle(autoTitle || 'My Funnel')
      }
      
      // Auto-generate slug from title
      if (!slug) {
        const autoSlug = (title || aiDescription)
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .substring(0, 50)
        setSlug(autoSlug)
      }
      
      console.log('✅ Generation successful!')
    } catch (err) {
      console.error('❌ Generation failed:', err)
      setError(err.message || 'Failed to generate funnel. Please try again.')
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
    
    if (!generatedHtml) {
      alert('Please generate a funnel page first using AI')
      return
    }
    
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please log in')
      setLoading(false)
      return
    }

    // Save funnel
    const { data, error } = await supabase.from('funnels').insert({
      title,
      slug,
      content: { html: generatedHtml },
      user_id: user.id,
      published: true
    }).select('id').single()

    if (error) {
      console.error('Save error:', error)
      alert('Error saving funnel: ' + error.message)
    } else {
      console.log('✅ Funnel saved:', data)
      navigate(`/funnels`)
    }
    setLoading(false)
  }

  const styleOptions = [
    { 
      id: 'modern', 
      name: 'Modern Tech', 
      icon: '🚀',
      description: 'Glassmorphism, purple gradients, sleek',
      color: 'from-violet-600 to-purple-600'
    },
    { 
      id: 'elegant', 
      name: 'Elegant Luxury', 
      icon: '✨',
      description: 'Serif fonts, gold accents, premium feel',
      color: 'from-amber-500 to-yellow-600'
    },
    { 
      id: 'bold', 
      name: 'Bold & Edgy', 
      icon: '⚡',
      description: 'Dark mode, neon pink/purple, energetic',
      color: 'from-pink-600 to-purple-600'
    },
    { 
      id: 'minimal', 
      name: 'Clean Minimal', 
      icon: '◻️',
      description: 'White space, Swiss design, simple',
      color: 'from-gray-600 to-gray-800'
    },
    { 
      id: 'corporate', 
      name: 'Corporate Pro', 
      icon: '🏢',
      description: 'Navy blue, professional, trustworthy',
      color: 'from-blue-700 to-blue-900'
    },
    { 
      id: 'restaurant', 
      name: 'Restaurant/Cafe', 
      icon: '🍽️',
      description: 'Warm earthy tones, appetizing, cozy',
      color: 'from-amber-600 to-orange-700'
    },
    { 
      id: 'ecommerce', 
      name: 'E-Commerce', 
      icon: '🛍️',
      description: 'Bright, product-focused, conversion-driven',
      color: 'from-orange-500 to-red-500'
    },
    { 
      id: 'creative', 
      name: 'Creative Studio', 
      icon: '🎨',
      description: 'Bold colors, artistic, playful',
      color: 'from-cyan-500 to-magenta-500'
    },
    { 
      id: 'startup', 
      name: 'Tech Startup', 
      icon: '💻',
      description: 'Dark mode, neon green, futuristic',
      color: 'from-green-500 to-emerald-600'
    },
    { 
      id: 'luxury', 
      name: 'Black & Gold', 
      icon: '💎',
      description: 'Exclusive, high-end, fashion/jewelry',
      color: 'from-yellow-600 to-amber-400'
    }
  ]

  const selectedStyleData = styleOptions.find(s => s.id === selectedStyle)

  return (
    <SubscriptionGuard feature="ai">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Create New Funnel</h1>
            <p className="text-gray-400 text-sm mt-1">Generate a complete landing page with AI</p>
          </div>
        </div>

        {/* AI Generator Card */}
        <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <h2 className="font-semibold text-white text-lg">AI Funnel Generator</h2>
          </div>
          <p className="text-sm text-gray-400 mb-4">
            Describe your business in detail and AI will create a complete, multi-section landing page with navigation, hero, services, testimonials, pricing, and contact form.
          </p>
          
          {/* Style Selector */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-300 mb-2 block">Choose a Design Style:</label>
            
            {/* Mobile: Dropdown */}
            <div className="md:hidden relative">
              <button
                type="button"
                onClick={() => setShowStyleDropdown(!showStyleDropdown)}
                className="w-full flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white"
              >
                <span className="flex items-center gap-2">
                  <span>{selectedStyleData?.icon}</span>
                  <span>{selectedStyleData?.name}</span>
                </span>
                <ChevronDown className={`w-4 h-4 transition ${showStyleDropdown ? 'rotate-180' : ''}`} />
              </button>
              {showStyleDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                  {styleOptions.map(style => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        setSelectedStyle(style.id)
                        setShowStyleDropdown(false)
                      }}
                      className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition ${
                        selectedStyle === style.id ? 'bg-gray-700 text-white' : 'text-gray-300'
                      }`}
                    >
                      <span className="text-lg">{style.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{style.name}</div>
                        <div className="text-xs text-gray-500">{style.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop: Grid */}
            <div className="hidden md:grid grid-cols-2 lg:grid-cols-5 gap-3">
              {styleOptions.map(style => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`relative p-3 rounded-xl border text-left transition-all ${
                    selectedStyle === style.id 
                      ? `bg-gradient-to-br ${style.color} border-transparent text-white shadow-lg scale-105` 
                      : 'bg-gray-800/80 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
                  }`}
                >
                  <span className="text-2xl block mb-1">{style.icon}</span>
                  <span className="font-semibold text-sm block">{style.name}</span>
                  <span className="text-xs opacity-75 block mt-0.5">{style.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description Input */}
          <div>
            <label className="text-sm font-medium text-gray-300 mb-2 block">
              Describe Your Business <span className="text-red-400">*</span>
            </label>
            <textarea
              placeholder="Describe your business in detail. For example: 'I run a premium wedding photography studio in Mumbai specializing in luxury destination weddings. We offer photography, videography, and custom wedding albums...'"
              value={aiDescription}
              onChange={(e) => {
                setAiDescription(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleGenerateAI()
                }
              }}
              rows={4}
              className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 text-white placeholder-gray-500 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Be specific — include what you do, who it's for, and what makes you unique. Press Ctrl+Enter to generate.
            </p>
          </div>
          
          {/* Generate Button */}
          <Button
            onClick={handleGenerateAI}
            disabled={generating || !aiDescription.trim()}
            className="mt-4 w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw className="w-5 h-5 animate-spin" />
                Generating Your Funnel...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5" />
                Generate Complete Funnel Page
              </span>
            )}
          </Button>
          
          {error && (
            <div className="mt-3 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm flex items-start gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Preview Section */}
        {showPreview && generatedHtml && (
          <div className="mb-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <Eye className="w-5 h-5 text-purple-400" />
                Preview Your Funnel
              </h2>
              <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">
                Style: {selectedStyleData?.name}
              </span>
            </div>
            
            {/* Desktop Preview */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-2xl">
              <div className="bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-gray-700">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-xs text-gray-500 ml-2">Preview — scroll inside to see full page</span>
              </div>
              <iframe
                srcDoc={generatedHtml}
                className="w-full h-[600px] border-0"
                title="Funnel Preview"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <Button 
                onClick={handleSave} 
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold py-3"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" />
                    Save & Publish Funnel
                  </span>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowPreview(false)
                  setGeneratedHtml('')
                  setError('')
                }}
                className="border-gray-600 text-gray-300 hover:bg-gray-800 flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
            </div>
          </div>
        )}

        {/* Manual Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Funnel Name {generatedHtml && <span className="text-green-400 text-xs">(auto-filled)</span>}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Awesome Funnel"
              className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-500"
            />
          </div>
          <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 p-5">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              URL Slug {generatedHtml && <span className="text-green-400 text-xs">(auto-filled)</span>}
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="my-funnel"
              className="w-full bg-gray-800/80 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your funnel will be at: <span className="text-purple-400">/funnel/{slug || 'your-slug'}</span>
            </p>
          </div>
        </div>
      </div>
    </SubscriptionGuard>
  )
}