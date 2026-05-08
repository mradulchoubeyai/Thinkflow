import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function WhatsAppTemplates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [content, setContent] = useState('')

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
    const { error } = await supabase
      .from('whatsapp_templates')
      .insert([{ name, content }])
    if (!error) {
      setShowForm(false)
      setName('')
      setContent('')
      fetchTemplates()
    } else {
      alert('Error creating template: ' + error.message)
    }
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading templates...</div>

  return (
    <SubscriptionGuard feature="whatsapp">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">WhatsApp Templates</h1>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            {showForm ? 'Cancel' : 'New Template'}
          </Button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white mb-4">Create Template</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Template Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <textarea
                placeholder="Message content (use {{name}} for lead name)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <Button 
                type="submit"
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                Save Template
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {templates.map((template) => (
            <ThemeCard key={template.id}>
              <h3 className="font-semibold text-white">{template.name}</h3>
              <p className="text-sm text-purple-300 mt-1">{template.content}</p>
              <p className="text-xs text-gray-500 mt-2">
                Created: {new Date(template.created_at).toLocaleDateString()}
              </p>
            </ThemeCard>
          ))}
          {templates.length === 0 && !showForm && (
            <div className="text-center py-12 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
              <p className="text-purple-300">No templates yet. Create your first!</p>
            </div>
          )}
        </div>
      </div>
    </SubscriptionGuard>
  )
}