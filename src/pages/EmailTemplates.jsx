import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'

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

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Email Templates</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Template'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 p-4 border rounded-lg bg-gray-50">
          <h2 className="font-semibold mb-3">
            {editingId ? 'Edit Template' : 'Create Template'}
          </h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Template Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Subject Line"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
            <textarea
              placeholder="Email content (HTML supported)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="w-full border rounded px-3 py-2 font-mono text-sm"
              required
            />
            <div className="flex gap-2">
              <Button type="submit">{editingId ? 'Update' : 'Save'}</Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {templates.map((template) => (
          <div key={template.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold">{template.name}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Subject: {template.subject}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Created: {new Date(template.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => editTemplate(template)}>
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => deleteTemplate(template.id)}>
                  Delete
                </Button>
              </div>
            </div>
            <div className="mt-2 p-2 bg-gray-50 rounded text-sm max-h-32 overflow-y-auto">
              {template.content.substring(0, 200)}...
            </div>
          </div>
        ))}
        {templates.length === 0 && (
          <p className="text-center text-gray-500 py-8">No templates yet. Create your first!</p>
        )}
      </div>
    </div>
  )
}