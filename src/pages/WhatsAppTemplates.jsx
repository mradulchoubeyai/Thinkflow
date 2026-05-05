import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { tw } from '../theme'
import ThemeCard from '../components/ui/ThemeCard'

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

  if (loading) return <div className="p-8 text-center text-gray-600">Loading templates...</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">WhatsApp Templates</h1>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gray-800 text-white hover:bg-gray-700"
        >
          {showForm ? 'Cancel' : 'New Template'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Create Template</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Template Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-700"
              required
            />
            <textarea
              placeholder="Message content (use {{name}} for lead name)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-700"
              required
            />
            <Button 
              type="submit"
              className="bg-gray-800 text-white hover:bg-gray-700"
            >
              Save Template
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {templates.map((template) => (
          <div key={template.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-gray-800">{template.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{template.content}</p>
            <p className="text-xs text-gray-400 mt-2">
              Created: {new Date(template.created_at).toLocaleDateString()}
            </p>
          </div>
        ))}
        {templates.length === 0 && !showForm && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">No templates yet. Create your first!</p>
          </div>
        )}
      </div>
    </div>
  )
}