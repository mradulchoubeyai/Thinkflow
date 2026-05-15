// src/pages/VisualEditor.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  Save, Eye, Plus, Trash2, GripVertical, Image, Type, Palette,
  Sparkles, RefreshCw, ArrowLeft, Monitor, Smartphone, Tablet
} from 'lucide-react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Parse AI-generated HTML into visual sections
function parseHTMLToSections(html, funnelTitle) {
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  const sections = []
  let idCounter = 0
  const nextId = (type) => `${type}_${Date.now()}_${idCounter++}`

  // Hero
  const h1 = tempDiv.querySelector('h1')
  const sub = tempDiv.querySelector('h1 + p, h1 ~ p, .subheading')
  const btn = tempDiv.querySelector('a[href], button, .btn, [class*="button"]')
  sections.push({
    id: nextId('hero'),
    type: 'hero',
    content: {
      heading: h1?.innerText?.trim() || funnelTitle || 'Welcome',
      subheading: sub?.innerText?.trim() || 'Your awesome funnel page',
      buttonText: btn?.innerText?.trim() || 'Get Started',
      buttonLink: btn?.getAttribute('href') || '#'
    }
  })

  // Features
  const cards = tempDiv.querySelectorAll('.card, [class*="service"], [class*="feature"], .grid > div, section > div')
  const items = []
  cards.forEach(card => {
    const title = card.querySelector('h2, h3, h4, strong, .title')
    const desc = card.querySelector('p, .desc')
    if (title && desc && desc.innerText.trim().length > 5) {
      items.push({ title: title.innerText.trim(), description: desc.innerText.trim().substring(0, 200) })
    }
  })
  if (items.length >= 2) {
    sections.push({ id: nextId('features'), type: 'features', content: { items: items.slice(0, 6) } })
  }

  // Testimonials
  const quotes = tempDiv.querySelectorAll('blockquote, .testimonial, [class*="review"], [class*="testimonial"]')
  quotes.forEach(el => {
    const text = el.innerText.trim()
    if (text.length > 20) {
      sections.push({ id: nextId('testimonial'), type: 'testimonial', content: { quote: text.substring(0, 300), author: 'Happy Customer' } })
    }
  })

  // Text sections
  const paragraphs = tempDiv.querySelectorAll('p, h2, h3, .content, .text')
  paragraphs.forEach(el => {
    const text = el.innerText.trim()
    if (text.length > 30 && !sections.some(s => s.content?.quote?.includes(text) || s.content?.subheading?.includes(text))) {
      sections.push({ id: nextId('text'), type: 'text', content: { text: text.substring(0, 500) } })
    }
  })

  // CTA
  sections.push({ id: nextId('cta'), type: 'cta', content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up Now', buttonLink: '#' } })

  return sections.length > 0 ? sections : getDefaultSections(funnelTitle)
}

function getDefaultSections(title) {
  return [
    { id: 'hero_1', type: 'hero', content: { heading: title || 'Welcome', subheading: 'Edit this to make it yours', buttonText: 'Get Started', buttonLink: '#' } },
    { id: 'features_1', type: 'features', content: { items: [{ title: 'Feature 1', description: 'Describe your feature' }, { title: 'Feature 2', description: 'Another great feature' }, { title: 'Feature 3', description: 'One more thing' }] } },
    { id: 'cta_1', type: 'cta', content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } }
  ]
}

function SortableSection({ section, onDelete, onUpdate, design, onEditText, editingText, viewMode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  function renderSection() {
    const s = section.content
    switch(section.type) {
      case 'hero':
        return (
          <div className="text-center py-16 md:py-24">
            {editingText === `${section.id}_heading` ? (
              <input value={s.heading} onChange={(e) => onUpdate(section.id, { heading: e.target.value })} onBlur={() => onEditText(null)} className="text-4xl md:text-5xl font-bold w-full text-center bg-transparent border-b-2 border-purple-300 px-2 py-1 outline-none" autoFocus />
            ) : (
              <h1 className="text-4xl md:text-6xl font-bold cursor-pointer hover:opacity-80 transition px-2 py-1 rounded" onClick={() => onEditText(`${section.id}_heading`)} style={{ color: design.primaryColor }}>{s.heading}</h1>
            )}
            {editingText === `${section.id}_subheading` ? (
              <input value={s.subheading} onChange={(e) => onUpdate(section.id, { subheading: e.target.value })} onBlur={() => onEditText(null)} className="text-xl w-full max-w-2xl mx-auto text-center bg-transparent border-b-2 border-purple-300 mt-4 px-2 py-1 outline-none" autoFocus />
            ) : (
              <p className="text-xl text-gray-600 mt-4 max-w-2xl mx-auto cursor-pointer hover:opacity-80" onClick={() => onEditText(`${section.id}_subheading`)}>{s.subheading}</p>
            )}
            <button className="mt-8 px-8 py-3 rounded-xl text-white text-lg font-semibold transition hover:opacity-90" style={{ backgroundColor: design.primaryColor }}>{s.buttonText}</button>
          </div>
        )
      case 'features':
        return (
          <div className="py-12">
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto px-4">
              {(s.items || []).map((item, idx) => (
                <div key={idx} className="text-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                  <div className="text-4xl mb-4">✨</div>
                  <h3 className="text-xl font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 mt-2">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )
      case 'testimonial':
        return (
          <div className="py-16 text-center max-w-3xl mx-auto px-4">
            <blockquote className="text-2xl italic text-gray-700 leading-relaxed">"{s.quote}"</blockquote>
            <p className="mt-4 font-semibold text-gray-900">— {s.author}</p>
          </div>
        )
      case 'cta':
        return (
          <div className="text-center py-20 rounded-2xl mx-4" style={{ backgroundColor: `${design.primaryColor}10` }}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">{s.heading}</h2>
            <button className="px-10 py-4 rounded-xl text-white text-lg font-semibold transition hover:opacity-90" style={{ backgroundColor: design.primaryColor }}>{s.buttonText}</button>
          </div>
        )
      case 'text':
        return (
          <div className="py-12 max-w-3xl mx-auto px-4">
            {editingText === `${section.id}_text` ? (
              <textarea value={s.text} onChange={(e) => onUpdate(section.id, { text: e.target.value })} onBlur={() => onEditText(null)} className="w-full text-lg bg-transparent border rounded-lg p-3 outline-none resize-none" rows={4} autoFocus />
            ) : (
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap cursor-pointer hover:bg-gray-50 px-2 py-1 rounded" onClick={() => onEditText(`${section.id}_text`)}>{s.text}</p>
            )}
          </div>
        )
      default:
        return <div className="p-8 text-center text-gray-500 border rounded-xl m-4">{section.type} section</div>
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {/* Toolbar */}
      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5 bg-white border border-gray-200 rounded-lg shadow-lg p-1">
        <div {...attributes} {...listeners} className="p-1.5 cursor-grab hover:bg-gray-100 rounded"><GripVertical className="w-3.5 h-3.5 text-gray-500" /></div>
        <button onClick={() => onDelete(section.id)} className="p-1.5 hover:bg-red-100 rounded"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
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
  const [design, setDesign] = useState({ primaryColor: '#7c3aed', backgroundColor: '#ffffff', fontFamily: 'Inter' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingText, setEditingText] = useState(null)
  const [viewMode, setViewMode] = useState('desktop')
  const [saveMessage, setSaveMessage] = useState('')

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    const { data } = await supabase.from('funnels').select('*').eq('id', id).single()
    
    if (data) {
      setFunnel(data)
      
      // Check all possible content sources
      if (data.content?.sections && data.content.sections.length > 0) {
        setSections(data.content.sections)
        if (data.content?.design) setDesign(data.content.design)
      } else if (data.content?.design_html?.trim().length > 100) {
        setSections(parseHTMLToSections(data.content.design_html, data.title))
      } else if (data.content?.html?.trim().length > 100) {
        setSections(parseHTMLToSections(data.content.html, data.title))
      } else if (typeof data.content === 'string' && data.content.trim().length > 100) {
        setSections(parseHTMLToSections(data.content, data.title))
      } else {
        setSections(getDefaultSections(data.title))
      }
    }
    setLoading(false)
  }

  function handleDragEnd(event) {
    const { active, over } = event
    if (active.id !== over?.id) {
      setSections(arrayMove(sections, sections.findIndex(s => s.id === active.id), sections.findIndex(s => s.id === over?.id)))
    }
  }

  function updateSection(sectionId, content) {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, content: { ...s.content, ...content } } : s))
  }

  function addSection(type) {
    const newId = `${type}_${Date.now()}`
    const defaults = {
      hero: { heading: 'New Hero', subheading: 'Edit this text', buttonText: 'Learn More', buttonLink: '#' },
      features: { items: [{ title: 'Feature 1', description: 'Description' }, { title: 'Feature 2', description: 'Description' }, { title: 'Feature 3', description: 'Description' }] },
      testimonial: { quote: 'This is amazing!', author: 'Happy Customer' },
      cta: { heading: 'Call to Action', buttonText: 'Get Started', buttonLink: '#' },
      text: { text: 'Edit this text to add your content...' }
    }
    setSections([...sections, { id: newId, type, content: defaults[type] || {} }])
  }

  function deleteSection(sectionId) { setSections(prev => prev.filter(s => s.id !== sectionId)) }

  async function handleSave() {
    setSaving(true); setSaveMessage('')
    const { error } = await supabase.from('funnels').update({ content: { sections, design } }).eq('id', id)
    if (error) setSaveMessage('❌ ' + error.message)
    else setSaveMessage('✅ Saved!')
    setSaving(false); setTimeout(() => setSaveMessage(''), 3000)
  }

  const viewModeClass = viewMode === 'mobile' ? 'max-w-sm' : viewMode === 'tablet' ? 'max-w-2xl' : 'max-w-6xl'

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><RefreshCw className="w-8 h-8 text-purple-400 animate-spin" /></div>

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm z-20">
        <div className="p-4 border-b"><h2 className="font-bold text-gray-800"><Sparkles className="w-4 h-4 text-purple-600 inline mr-1" />Visual Editor</h2><p className="text-xs text-gray-500 truncate mt-1">{funnel?.title}</p></div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          <div className="bg-gray-50 rounded-xl p-3">
            <h3 className="font-medium text-sm text-gray-700 mb-3"><Palette className="w-4 h-4 text-purple-500 inline mr-1" />Theme</h3>
            <div className="space-y-2">
              <div className="flex justify-between"><label className="text-xs">Primary</label><input type="color" value={design.primaryColor} onChange={(e) => setDesign({...design, primaryColor: e.target.value})} className="w-8 h-8 rounded border-0 cursor-pointer" /></div>
              <div className="flex justify-between"><label className="text-xs">Background</label><input type="color" value={design.backgroundColor} onChange={(e) => setDesign({...design, backgroundColor: e.target.value})} className="w-8 h-8 rounded border-0 cursor-pointer" /></div>
              <div><label className="text-xs block mb-1">Font</label><select value={design.fontFamily} onChange={(e) => setDesign({...design, fontFamily: e.target.value})} className="w-full border rounded px-2 py-1.5 text-xs"><option>Inter</option><option>Roboto</option><option>Poppins</option><option>Montserrat</option></select></div>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-sm text-gray-700 mb-2">Add Section</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {[{ type: 'hero', icon: '🎯', label: 'Hero' }, { type: 'features', icon: '✨', label: 'Features' }, { type: 'testimonial', icon: '💬', label: 'Testimonial' }, { type: 'cta', icon: '📢', label: 'CTA' }, { type: 'text', icon: '📝', label: 'Text' }].map(b => (
                <button key={b.type} onClick={() => addSection(b.type)} className="flex items-center gap-2 p-2 bg-white border rounded-lg hover:bg-purple-50 text-sm"><span>{b.icon}</span>{b.label}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t space-y-2">
          {saveMessage && <p className={`text-xs text-center ${saveMessage.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>{saveMessage}</p>}
          <Button onClick={handleSave} disabled={saving} size="sm" className="w-full bg-purple-600 text-white"><Save className="w-3.5 h-3.5 mr-2" />{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b px-4 py-2 flex items-center justify-between sticky top-0 z-10">
          <button onClick={() => navigate('/funnels')} className="text-gray-500 hover:text-gray-700 flex items-center gap-1"><ArrowLeft className="w-4 h-4" />Back</button>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setViewMode('mobile')} className={`p-1.5 rounded ${viewMode === 'mobile' ? 'bg-white shadow' : ''}`}><Smartphone className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('tablet')} className={`p-1.5 rounded ${viewMode === 'tablet' ? 'bg-white shadow' : ''}`}><Tablet className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('desktop')} className={`p-1.5 rounded ${viewMode === 'desktop' ? 'bg-white shadow' : ''}`}><Monitor className="w-4 h-4" /></button>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.open(`/funnel/${funnel?.slug}`, '_blank')}><Eye className="w-3.5 h-3.5 mr-1" />Preview</Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center bg-gray-200/50">
          <div className={`w-full ${viewModeClass} bg-white shadow-xl rounded-lg overflow-hidden min-h-full transition-all`} style={{ fontFamily: design.fontFamily }}>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                {sections.map((section) => (
                  <SortableSection key={section.id} section={section} onDelete={deleteSection} onUpdate={updateSection} design={design} editingText={editingText} onEditText={setEditingText} viewMode={viewMode} />
                ))}
              </SortableContext>
            </DndContext>
            {sections.length === 0 && (
              <div className="text-center py-32"><Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500 text-lg mb-4">No sections yet</p><p className="text-gray-400 text-sm">Add sections from the left panel to start building</p></div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}