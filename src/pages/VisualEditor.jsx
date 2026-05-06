import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Plus, Trash2, GripVertical, Image, Type, Palette } from 'lucide-react'
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'

export default function VisualEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [sections, setSections] = useState([])
  const [design, setDesign] = useState({
    primaryColor: '#7c3aed',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingText, setEditingText] = useState(null)

  useEffect(() => {
    fetchFunnel()
  }, [id])

  async function fetchFunnel() {
    const { data } = await supabase
      .from('funnels')
      .select('*')
      .eq('id', id)
      .single()
    
    if (data) {
      setFunnel(data)
      // Load design settings or create default
      const settings = data.design_settings || {}
      setSections(settings.sections || getDefaultSections())
      setDesign(settings.theme || {
        primaryColor: '#7c3aed',
        backgroundColor: '#ffffff',
        fontFamily: 'Inter'
      })
    }
    setLoading(false)
  }

  function getDefaultSections() {
    return [
      { id: 'hero1', type: 'hero', content: { heading: 'Welcome to Your Funnel', subheading: 'Edit this text to make it yours', buttonText: 'Get Started', buttonLink: '#', image: null } },
      { id: 'features1', type: 'features', content: { items: [{ title: 'Feature 1', description: 'Describe your feature' }] } },
      { id: 'cta1', type: 'cta', content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up Now', buttonLink: '#' } }
    ]
  }

  function handleDragEnd(event) {
    const { active, over } = event
    if (active.id !== over?.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id)
      const newIndex = sections.findIndex(s => s.id === over?.id)
      setSections(arrayMove(sections, oldIndex, newIndex))
    }
  }

  function updateSectionContent(sectionId, content) {
    setSections(prev => prev.map(s => 
      s.id === sectionId ? { ...s, content: { ...s.content, ...content } } : s
    ))
  }

  function addSection(type) {
    const newSection = {
      id: `${type}_${Date.now()}`,
      type: type,
      content: getDefaultContentForType(type)
    }
    setSections([...sections, newSection])
  }

  function deleteSection(sectionId) {
    setSections(prev => prev.filter(s => s.id !== sectionId))
  }

  function getDefaultContentForType(type) {
    switch(type) {
      case 'hero':
        return { heading: 'New Hero Section', subheading: 'Edit this text', buttonText: 'Learn More', buttonLink: '#', image: null }
      case 'features':
        return { items: [{ title: 'New Feature', description: 'Describe your feature' }] }
      case 'testimonial':
        return { quote: 'This is amazing!', author: 'Happy Customer' }
      case 'cta':
        return { heading: 'Call to Action', buttonText: 'Get Started', buttonLink: '#' }
      case 'text':
        return { text: 'Edit this text to add your content...' }
      default:
        return {}
    }
  }

  async function handleSave() {
    setSaving(true)
    const { error } = await supabase
      .from('funnels')
      .update({
        design_settings: {
          theme: design,
          sections: sections
        }
      })
      .eq('id', id)
    
    if (error) {
      alert('Error saving: ' + error.message)
    } else {
      alert('Saved successfully!')
    }
    setSaving(false)
  }

  function renderSection(section) {
    switch(section.type) {
      case 'hero':
        return (
          <div className="text-center py-16">
            {editingText === `${section.id}_heading` ? (
              <input
                value={section.content.heading}
                onChange={(e) => updateSectionContent(section.id, { heading: e.target.value })}
                onBlur={() => setEditingText(null)}
                className="text-4xl md:text-5xl font-bold w-full text-center bg-transparent border rounded px-2 py-1"
                autoFocus
              />
            ) : (
              <h1 
                className="text-4xl md:text-5xl font-bold cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
                onClick={() => setEditingText(`${section.id}_heading`)}
                style={{ color: design.primaryColor }}
              >
                {section.content.heading}
              </h1>
            )}
            <p className="text-xl text-gray-600 mt-4">{section.content.subheading}</p>
            <button className="mt-6 px-6 py-2 rounded-lg text-white" style={{ backgroundColor: design.primaryColor }}>
              {section.content.buttonText}
            </button>
          </div>
        )
      case 'features':
        return (
          <div className="grid md:grid-cols-3 gap-6 py-12">
            {section.content.items?.map((item, idx) => (
              <div key={idx} className="text-center p-6 border rounded-lg">
                <div className="text-4xl mb-3">✨</div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-gray-600 mt-2">{item.description}</p>
              </div>
            ))}
          </div>
        )
      case 'cta':
        return (
          <div className="text-center py-16 bg-gray-50 rounded-xl">
            <h2 className="text-3xl font-bold">{section.content.heading}</h2>
            <button className="mt-6 px-8 py-3 rounded-lg text-white" style={{ backgroundColor: design.primaryColor }}>
              {section.content.buttonText}
            </button>
          </div>
        )
      default:
        return <div className="p-4 border rounded">{section.content.text || 'Section'}</div>
    }
  }

  if (loading) return <div className="p-8 text-center">Loading editor...</div>

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar - Controls */}
      <div className="w-80 bg-white border-r p-4 overflow-y-auto">
        <h2 className="font-bold text-lg mb-4">Design Controls</h2>
        
        {/* Theme Settings */}
        <div className="mb-6">
          <h3 className="font-medium mb-2 flex items-center gap-2"><Palette className="w-4 h-4" /> Theme</h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm block mb-1">Primary Color</label>
              <input
                type="color"
                value={design.primaryColor}
                onChange={(e) => setDesign({...design, primaryColor: e.target.value})}
                className="w-full h-10 rounded border"
              />
            </div>
            <div>
              <label className="text-sm block mb-1">Background Color</label>
              <input
                type="color"
                value={design.backgroundColor}
                onChange={(e) => setDesign({...design, backgroundColor: e.target.value})}
                className="w-full h-10 rounded border"
              />
            </div>
            <div>
              <label className="text-sm block mb-1">Font Family</label>
              <select
                value={design.fontFamily}
                onChange={(e) => setDesign({...design, fontFamily: e.target.value})}
                className="w-full border rounded px-2 py-1"
              >
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Poppins">Poppins</option>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Montserrat">Montserrat</option>
              </select>
            </div>
          </div>
        </div>

        {/* Add Section */}
        <div className="mb-6">
          <h3 className="font-medium mb-2">Add Section</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={() => addSection('hero')}>Hero</Button>
            <Button size="sm" onClick={() => addSection('features')}>Features</Button>
            <Button size="sm" onClick={() => addSection('testimonial')}>Testimonial</Button>
            <Button size="sm" onClick={() => addSection('cta')}>CTA</Button>
            <Button size="sm" onClick={() => addSection('text')}>Text</Button>
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving} className="w-full bg-purple-600 text-white">
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      {/* Right Canvas - Live Preview */}
      <div className="flex-1 overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-3 flex justify-between items-center">
          <h2 className="font-semibold">Live Preview</h2>
          <Button variant="outline" onClick={() => window.open(`/funnel/${funnel?.slug}`, '_blank')}>
            <Eye className="w-4 h-4 mr-2" /> View Published
          </Button>
        </div>

        <div 
          className="min-h-screen p-6"
          style={{ 
            backgroundColor: design.backgroundColor,
            fontFamily: design.fontFamily
          }}
        >
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
              {sections.map((section) => (
                <div key={section.id} className="relative group border-2 border-transparent hover:border-purple-300 mb-4 p-2 rounded">
                  <div className="absolute -left-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition">
                    <GripVertical className="w-5 h-5 text-gray-400 cursor-grab" />
                  </div>
                  <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition">
                    <button onClick={() => deleteSection(section.id)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  {renderSection(section)}
                </div>
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </div>
    </div>
  )
}