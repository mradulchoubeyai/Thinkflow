import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Plus, Trash2, GripVertical, Image, Type, Palette } from 'lucide-react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Sortable section component
function SortableSection({ section, onDelete, onUpdate, design, onEditText, editingText }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  function renderSection() {
    switch(section.type) {
      case 'hero':
        return (
          <div className="text-center py-16">
            {editingText === `${section.id}_heading` ? (
              <input
                value={section.content.heading}
                onChange={(e) => onUpdate(section.id, { heading: e.target.value })}
                onBlur={() => onEditText(null)}
                className="text-4xl md:text-5xl font-bold w-full text-center bg-transparent border rounded px-2 py-1"
                autoFocus
              />
            ) : (
              <h1 
                className="text-4xl md:text-5xl font-bold cursor-pointer hover:bg-gray-100 px-2 py-1 rounded inline-block"
                onClick={() => onEditText(`${section.id}_heading`)}
                style={{ color: design.primaryColor }}
              >
                {section.content.heading}
              </h1>
            )}
            <p className="text-xl text-gray-600 mt-4">{section.content.subheading}</p>
            <button className="mt-6 px-6 py-2 rounded-lg text-white transition" style={{ backgroundColor: design.primaryColor }}>
              {section.content.buttonText}
            </button>
          </div>
        )
      case 'features':
        return (
          <div className="grid md:grid-cols-3 gap-6 py-12">
            {section.content.items?.map((item, idx) => (
              <div key={idx} className="text-center p-6 border rounded-lg bg-white shadow-sm">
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
            <button className="mt-6 px-8 py-3 rounded-lg text-white transition" style={{ backgroundColor: design.primaryColor }}>
              {section.content.buttonText}
            </button>
          </div>
        )
      case 'testimonial':
        return (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-xl italic text-gray-700">"{section.content.quote}"</p>
            <p className="mt-4 font-semibold">— {section.content.author}</p>
          </div>
        )
      default:
        return <div className="p-4 border rounded-lg">{section.content.text || 'Section'}</div>
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group border-2 border-transparent hover:border-purple-300 mb-4 p-2 rounded">
      {/* Drag Handle */}
      <div className="absolute -left-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition cursor-grab" {...attributes} {...listeners}>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>
      {/* Delete Button */}
      <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition">
        <button onClick={() => onDelete(section.id)} className="text-red-500 hover:text-red-700">
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
      {renderSection()}
    </div>
  )
}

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

  function updateSection(sectionId, content) {
    setSections(prev => prev.map(s => 
      s.id === sectionId ? { ...s, content: { ...s.content, ...content } } : s
    ))
  }

  function addSection(type) {
    const newId = `${type}_${Date.now()}`
    const defaultContent = {
      hero: { heading: 'New Hero Section', subheading: 'Edit this text', buttonText: 'Learn More', buttonLink: '#' },
      features: { items: [{ title: 'New Feature', description: 'Describe your feature' }] },
      testimonial: { quote: 'This is amazing!', author: 'Happy Customer' },
      cta: { heading: 'Call to Action', buttonText: 'Get Started', buttonLink: '#' },
      text: { text: 'Edit this text to add your content...' }
    }
    setSections([...sections, { id: newId, type, content: defaultContent[type] || {} }])
  }

  function deleteSection(sectionId) {
    setSections(prev => prev.filter(s => s.id !== sectionId))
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

  if (loading) return <div className="p-8 text-center text-purple-300">Loading editor...</div>

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar - Controls */}
      <div className="w-80 bg-white border-r p-4 overflow-y-auto shadow-lg">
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
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
            <div>
              <label className="text-sm block mb-1">Background Color</label>
              <input
                type="color"
                value={design.backgroundColor}
                onChange={(e) => setDesign({...design, backgroundColor: e.target.value})}
                className="w-full h-10 rounded border cursor-pointer"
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
                <option value="Open Sans">Open Sans</option>
              </select>
            </div>
          </div>
        </div>

        {/* Add Section */}
        <div className="mb-6">
          <h3 className="font-medium mb-2">Add Section</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onClick={() => addSection('hero')}>➕ Hero</Button>
            <Button size="sm" variant="outline" onClick={() => addSection('features')}>✨ Features</Button>
            <Button size="sm" variant="outline" onClick={() => addSection('testimonial')}>💬 Testimonial</Button>
            <Button size="sm" variant="outline" onClick={() => addSection('cta')}>🎯 CTA</Button>
            <Button size="sm" variant="outline" onClick={() => addSection('text')}>📝 Text</Button>
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving} className="w-full bg-purple-600 text-white hover:bg-purple-700">
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>

      {/* Right Canvas - Live Preview */}
      <div className="flex-1 overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-3 flex justify-between items-center shadow-sm">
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
                <SortableSection
                  key={section.id}
                  section={section}
                  onDelete={deleteSection}
                  onUpdate={updateSection}
                  design={design}
                  editingText={editingText}
                  onEditText={setEditingText}
                />
              ))}
            </SortableContext>
          </DndContext>

          {sections.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <p>No sections yet. Add a section from the left panel!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}