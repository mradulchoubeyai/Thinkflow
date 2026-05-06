import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'

export default function EmailTemplates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    const { data, error } = await supabase
      .from('email_templates')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setTemplates(data)
    setLoading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    
    if (editingId) {
      const { error } = await supabase
        .from('email_templates')
        .update({ name, subject, content })
        .eq('id', editingId)
      if (!error) {
        alert('Template updated!')
        resetForm()
        fetchTemplates()
      }
    } else {
      const { error } = await supabase
        .from('email_templates')
        .insert([{ name, subject, content }])
      if (!error) {
        alert('Template created!')
        resetForm()
        fetchTemplates()
      }
    }
  }

  function resetForm() {
    setShowForm(false)
    setEditingId(null)
    setName('')
    setSubject('')
    setContent('')
  }

  function editTemplate(template) {
    setEditingId(template.id)
    setName(template.name)
    setSubject(template.subject)
    setContent(template.content)
    setShowForm(true)
  }

  async function deleteTemplate(id) {
    if (confirm('Delete this template?')) {
      const { error } = await supabase
        .from('email_templates')
        .delete()
        .eq('id', id)
      if (!error) fetchTemplates()
    }
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading templates...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Email Templates</h1>
        <Button onClick={() => setShowForm(!showForm)} className="bg-purple-600 text-white hover:bg-purple-700">
          {showForm ? 'Cancel' : 'New Template'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <h2 className="font-semibold text-white mb-4">
            {editingId ? 'Edit Template' : 'Create Template'}
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Template Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Subject Line"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <textarea
              placeholder="Email content (HTML supported)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm"
              required
            />
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="bg-purple-600 text-white hover:bg-purple-700">
                {editingId ? 'Update' : 'Save'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm} className="border-purple-600 text-purple-300 hover:bg-purple-800">
                Cancel
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {templates.map((template) => (
          <ThemeCard key={template.id}>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-white">{template.name}</h3>
                <p className="text-sm text-purple-300 mt-1">
                  Subject: {template.subject}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Created: {new Date(template.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => editTemplate(template)} className="border-purple-600 text-purple-300 hover:bg-purple-800">
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => deleteTemplate(template.id)} className="border-red-600 text-red-400 hover:bg-red-900/30">
                  Delete
                </Button>
              </div>
            </div>
            <div className="mt-3 p-3 bg-purple-900/20 rounded-lg text-sm text-gray-300 max-h-32 overflow-y-auto">
              {template.content.substring(0, 200)}...
            </div>
          </ThemeCard>
        ))}
        {templates.length === 0 && !showForm && (
          <div className="text-center py-12 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <p className="text-purple-300">No templates yet. Create your first!</p>
          </div>
        )}
      </div>
    </div>
  )
}