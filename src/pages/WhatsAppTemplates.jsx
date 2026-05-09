// src/pages/WhatsAppTemplates.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { Sparkles, Copy, Trash2 } from 'lucide-react'
import { generateTemplateContent } from '../services/aiWhatsAppService'

export default function WhatsAppTemplates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  
  // AI generation states
  const [showAIGenerator, setShowAIGenerator] = useState(false)
  const [businessDesc, setBusinessDesc] = useState('')
  const [templateType, setTemplateType] = useState('welcome')
  const [generating, setGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    const { data, error } = await supabase
      .from('whatsapp_templates')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setTemplates(data)
    setLoading(false)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!name || !content) {
      alert('Please fill in all fields')
      return
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      alert('Please log in again')
      return
    }

    const { error } = await supabase
      .from('whatsapp_templates')
      .insert([{ 
        name, 
        content,
        user_id: user.id 
      }])
    
    if (!error) {
      setShowForm(false)
      setName('')
      setContent('')
      fetchTemplates()
    } else {
      alert('Error creating template: ' + error.message)
    }
  }

  async function handleAIGenerate() {
    if (!businessDesc.trim()) {
      alert('Please describe your business')
      return
    }

    setGenerating(true)
    try {
      const message = await generateTemplateContent(businessDesc, templateType)
      setGeneratedContent(message)
      setContent(message)
    } catch (error) {
      alert('AI generation failed: ' + error.message)
    }
    setGenerating(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this template?')) return
    const { error } = await supabase
      .from('whatsapp_templates')
      .delete()
      .eq('id', id)
    if (!error) fetchTemplates()
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  const templateTypes = [
    { value: 'welcome', label: '👋 Welcome Message', desc: 'For new leads' },
    { value: 'followup', label: '📞 Follow-up', desc: 'After initial contact' },
    { value: 'promotion', label: '🎉 Promotion', desc: 'Offers & discounts' },
    { value: 'reminder', label: '⏰ Reminder', desc: 'Appointments/events' },
    { value: 'thank_you', label: '🙏 Thank You', desc: 'After purchase' },
  ]

  if (loading) return <div className="p-8 text-center text-purple-300">Loading templates...</div>

  return (
    <SubscriptionGuard feature="whatsapp">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">WhatsApp Templates</h1>
          <div className="flex gap-2">
            <Button 
              onClick={() => setShowAIGenerator(!showAIGenerator)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Generate
            </Button>
            <Button 
              onClick={() => setShowForm(!showForm)}
              className="bg-purple-600 text-white hover:bg-purple-700"
            >
              {showForm ? 'Cancel' : 'New Template'}
            </Button>
          </div>
        </div>

        {/* AI Generator Card */}
        {showAIGenerator && (
          <div className="mb-6 p-6 bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-sm rounded-xl border border-purple-700">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              AI Template Generator
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-purple-200 mb-1 block">Describe your business</label>
                <input
                  type="text"
                  placeholder="e.g., Premium real estate agency in Mumbai"
                  value={businessDesc}
                  onChange={(e) => setBusinessDesc(e.target.value)}
                  className="w-full bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-sm text-purple-200 mb-2 block">Template Type</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {templateTypes.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setTemplateType(type.value)}
                      className={`p-3 rounded-lg text-center text-xs transition ${
                        templateType === type.value
                          ? 'bg-purple-600 text-white border border-purple-400'
                          : 'bg-gray-800 text-gray-300 border border-gray-700 hover:border-purple-500'
                      }`}
                    >
                      <div className="text-lg mb-1">{type.label.split(' ')[0]}</div>
                      <div className="font-medium">{type.label.split(' ').slice(1).join(' ')}</div>
                      <div className="text-gray-500 mt-0.5">{type.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleAIGenerate}
                disabled={generating || !businessDesc}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Message
                  </>
                )}
              </Button>

              {generatedContent && (
                <div className="mt-4">
                  <label className="text-sm text-green-400 mb-2 block">Generated Message:</label>
                  <div className="bg-gray-800 rounded-lg p-4 border border-green-700">
                    <p className="text-white">{generatedContent}</p>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => copyToClipboard(generatedContent)}
                        className="bg-gray-700 text-white hover:bg-gray-600"
                      >
                        <Copy className="w-3 h-3 mr-1" /> Copy
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setContent(generatedContent)
                          setShowForm(true)
                          setShowAIGenerator(false)
                        }}
                        className="bg-purple-600 text-white hover:bg-purple-700"
                      >
                        Use as Template
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Create Template Form */}
        {showForm && (
          <form onSubmit={handleCreate} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white mb-4">Create Template</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-purple-300 mb-1 block">Template Name</label>
                <input
                  type="text"
                  placeholder="Welcome Message, Follow-up, etc."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-purple-300 mb-1 block">
                  Message Content
                  <span className="text-gray-500 ml-2">(use {'{{name}}'} for lead's name)</span>
                </label>
                <textarea
                  placeholder="Hi {{name}}, thanks for your interest! We'd love to help you get started..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">{content.length}/250 characters (recommended)</p>
              </div>
              <Button 
                type="submit"
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                Save Template
              </Button>
            </div>
          </form>
        )}

        {/* Templates List */}
        <div className="space-y-3">
          {templates.map((template) => (
            <ThemeCard key={template.id} className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-white">{template.name}</h3>
                <p className="text-sm text-purple-300 mt-1">{template.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Created: {new Date(template.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => copyToClipboard(template.content)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"
                  title="Copy"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(template.id)}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </ThemeCard>
          ))}
          {templates.length === 0 && !showForm && !showAIGenerator && (
            <div className="text-center py-12 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
              <p className="text-purple-300 text-lg mb-2">No templates yet</p>
              <p className="text-gray-500 text-sm">Create your first template or use AI to generate one!</p>
            </div>
          )}
        </div>
      </div>
    </SubscriptionGuard>
  )
}