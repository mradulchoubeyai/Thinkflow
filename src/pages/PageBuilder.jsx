// src/pages/PageBuilder.jsx
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  Save, Eye, Plus, Trash2, GripVertical, Type, Image, Palette, 
  Layout, X, Move, Copy, ArrowUp, ArrowDown, Sparkles, Undo2, Redo2,
  Smartphone, Monitor, Tablet
} from 'lucide-react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function parseHTMLToBlocks(html, funnelTitle) {
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  const blocks = []
  
  const heroHeading = tempDiv.querySelector('h1')
  const heroSubheading = tempDiv.querySelector('.text-gray-600, p')
  
  blocks.push({
    id: `hero_${Date.now()}`,
    type: 'hero',
    content: {
      heading: heroHeading?.innerText || funnelTitle || 'Welcome',
      subheading: heroSubheading?.innerText || 'Edit this text to make it yours',
      buttonText: 'Get Started',
      buttonLink: '#'
    }
  })
  
  blocks.push({
    id: `text_${Date.now() + 1}`,
    type: 'text',
    content: { content: html.replace(/<[^>]*>/g, ' ').substring(0, 500) }
  })
  
  blocks.push({
    id: `cta_${Date.now() + 2}`,
    type: 'cta',
    content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up Now', buttonLink: '#' }
  })
  
  return blocks
}

const blockLibrary = {
  hero: { name: 'Hero Section', icon: '🎯', default: { heading: 'New Hero', subheading: 'Edit this text', buttonText: 'Get Started', buttonLink: '#' } },
  features: { name: 'Features Grid', icon: '✨', default: { items: [{ title: 'Feature 1', description: 'Describe your feature' }, { title: 'Feature 2', description: 'Another great feature' }, { title: 'Feature 3', description: 'One more thing' }] } },
  testimonial: { name: 'Testimonial', icon: '💬', default: { quote: 'This is amazing!', author: 'Happy Customer', role: 'CEO' } },
  cta: { name: 'Call to Action', icon: '🎯', default: { heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } },
  text: { name: 'Text Block', icon: '📝', default: { content: 'Edit this text to add your content...' } },
  image: { name: 'Image Block', icon: '🖼️', default: { imageUrl: '', caption: '', alt: '' } },
  spacer: { name: 'Spacer', icon: '⬜', default: { height: 60 } },
  pricing: { name: 'Pricing Table', icon: '💰', default: { heading: 'Our Plans', plans: [{ name: 'Basic', price: '₹999', features: ['Feature 1', 'Feature 2'] }] } },
  faq: { name: 'FAQ Section', icon: '❓', default: { heading: 'Frequently Asked Questions', items: [{ question: 'Your question?', answer: 'Your answer.' }] } },
}

function SortableBlock({ block, onUpdate, onDelete, onEditBlock, editingBlock, onDuplicate, onMoveUp, onMoveDown, isFirst, isLast, design, viewMode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const [localContent, setLocalContent] = useState(block.content)
  const [isEditing, setIsEditing] = useState(editingBlock === block.id)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => { setIsEditing(editingBlock === block.id) }, [editingBlock])

  async function uploadImage(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fileName = `${Date.now()}_${file.name}`
      const { data, error } = await supabase.storage.from('funnel-images').upload(fileName, file)
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('funnel-images').getPublicUrl(fileName)
      setLocalContent({...localContent, imageUrl: publicUrl})
    } catch (err) { alert('Upload failed: ' + err.message) }
    setUploading(false)
  }

  function handleSave() {
    onUpdate(block.id, localContent)
    onEditBlock(null)
  }

  function renderEditor() {
    const inputClass = "w-full border border-purple-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
    
    switch(block.type) {
      case 'hero':
        return (
          <div className="space-y-3 p-4 bg-purple-50/50 rounded-lg border border-purple-200">
            <input type="text" value={localContent.heading || ''} onChange={(e) => setLocalContent({...localContent, heading: e.target.value})} className={inputClass} placeholder="Heading" />
            <input type="text" value={localContent.subheading || ''} onChange={(e) => setLocalContent({...localContent, subheading: e.target.value})} className={inputClass} placeholder="Subheading" />
            <input type="text" value={localContent.buttonText || ''} onChange={(e) => setLocalContent({...localContent, buttonText: e.target.value})} className={inputClass} placeholder="Button Text" />
            <input type="text" value={localContent.buttonLink || ''} onChange={(e) => setLocalContent({...localContent, buttonLink: e.target.value})} className={inputClass} placeholder="Button Link" />
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-gray-300 text-gray-600">Cancel</Button>
            </div>
          </div>
        )
      
      case 'features':
        return (
          <div className="space-y-3 p-4 bg-purple-50/50 rounded-lg border border-purple-200">
            {(localContent.items || []).map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input type="text" value={item.title || ''} onChange={(e) => { const items = [...(localContent.items || [])]; items[idx] = {...items[idx], title: e.target.value}; setLocalContent({...localContent, items}) }} className={inputClass} placeholder={`Feature ${idx + 1} title`} />
                <input type="text" value={item.description || ''} onChange={(e) => { const items = [...(localContent.items || [])]; items[idx] = {...items[idx], description: e.target.value}; setLocalContent({...localContent, items}) }} className={inputClass} placeholder="Description" />
              </div>
            ))}
            <Button size="sm" variant="outline" onClick={() => { const items = [...(localContent.items || []), { title: '', description: '' }]; setLocalContent({...localContent, items}) }} className="border-purple-300 text-purple-600">+ Add Feature</Button>
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-gray-300 text-gray-600">Cancel</Button>
            </div>
          </div>
        )

      case 'image':
        return (
          <div className="space-y-3 p-4 bg-purple-50/50 rounded-lg border border-purple-200">
            {localContent.imageUrl && <img src={localContent.imageUrl} alt="Preview" className="w-full h-40 object-cover rounded-lg" />}
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} className="border-purple-300 text-purple-600 w-full">{uploading ? 'Uploading...' : 'Upload Image'}</Button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={uploadImage} className="hidden" />
            <input type="text" value={localContent.caption || ''} onChange={(e) => setLocalContent({...localContent, caption: e.target.value})} className={inputClass} placeholder="Caption" />
            <input type="text" value={localContent.alt || ''} onChange={(e) => setLocalContent({...localContent, alt: e.target.value})} className={inputClass} placeholder="Alt text" />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-gray-300 text-gray-600">Cancel</Button>
            </div>
          </div>
        )
      
      case 'text':
      case 'testimonial':
      case 'cta':
      default:
        return (
          <div className="space-y-3 p-4 bg-purple-50/50 rounded-lg border border-purple-200">
            {Object.entries(localContent).map(([key, value]) => {
              if (key === 'items' || key === 'plans' || typeof value === 'object') return null
              return (
                <div key={key}>
                  <label className="text-xs text-purple-600 capitalize mb-1 block">{key.replace(/([A-Z])/g, ' $1')}</label>
                  {key === 'content' || value?.length > 50 ? (
                    <textarea value={value || ''} onChange={(e) => setLocalContent({...localContent, [key]: e.target.value})} className={inputClass} rows={3} />
                  ) : (
                    <input type="text" value={value || ''} onChange={(e) => setLocalContent({...localContent, [key]: e.target.value})} className={inputClass} />
                  )}
                </div>
              )
            })}
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-gray-300 text-gray-600">Cancel</Button>
            </div>
          </div>
        )
    }
  }

  function renderBlockPreview() {
    if (isEditing) return <div className="border-2 border-purple-500 rounded-lg p-4 bg-white shadow-lg">{renderEditor()}</div>

    const b = block.content
    switch(block.type) {
      case 'hero':
        return (
          <div className="text-center py-20" style={{ backgroundColor: design.backgroundColor }}>
            <h1 className="text-4xl md:text-6xl font-bold mb-4" style={{ color: design.primaryColor }}>{b.heading}</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">{b.subheading}</p>
            <button className="mt-8 px-8 py-3 rounded-xl text-white text-lg font-semibold transition hover:opacity-90" style={{ backgroundColor: design.primaryColor }}>{b.buttonText}</button>
          </div>
        )
      case 'features':
        return (
          <div className="py-16" style={{ backgroundColor: design.backgroundColor }}>
            <div className="max-w-6xl mx-auto px-4">
              <div className="grid md:grid-cols-3 gap-8">
                {(b.items || []).map((item, idx) => (
                  <div key={idx} className="text-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="text-4xl mb-4">✨</div>
                    <h3 className="text-xl font-semibold text-gray-900">{item.title}</h3>
                    <p className="text-gray-600 mt-2">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      case 'testimonial':
        return (
          <div className="py-16 text-center" style={{ backgroundColor: design.backgroundColor }}>
            <blockquote className="text-2xl italic text-gray-700 max-w-2xl mx-auto">"{b.quote}"</blockquote>
            <p className="mt-4 font-semibold text-gray-900">{b.author}</p>
            {b.role && <p className="text-sm text-gray-500">{b.role}</p>}
          </div>
        )
      case 'cta':
        return (
          <div className="text-center py-20" style={{ backgroundColor: `${design.primaryColor}10` }}>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">{b.heading}</h2>
            <button className="px-10 py-4 rounded-xl text-white text-lg font-semibold hover:opacity-90 transition" style={{ backgroundColor: design.primaryColor }}>{b.buttonText}</button>
          </div>
        )
      case 'image':
        return b.imageUrl ? (
          <div className="py-8 text-center" style={{ backgroundColor: design.backgroundColor }}>
            <img src={b.imageUrl} alt={b.alt || b.caption} className="max-w-full h-auto mx-auto rounded-xl shadow-lg" />
            {b.caption && <p className="text-sm text-gray-500 mt-3">{b.caption}</p>}
          </div>
        ) : (
          <div className="py-12 text-center border-2 border-dashed border-gray-300 rounded-xl m-4" style={{ backgroundColor: design.backgroundColor }}>
            <Image className="w-12 h-12 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500">Click to add an image</p>
          </div>
        )
      case 'text':
        return (
          <div className="py-12 max-w-3xl mx-auto px-4" style={{ backgroundColor: design.backgroundColor }}>
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: b.content?.replace(/\n/g, '<br/>') }} />
          </div>
        )
      case 'spacer':
        return <div style={{ height: b.height || 60, backgroundColor: design.backgroundColor }} />
      default:
        return <div className="p-8 text-center text-gray-500 border rounded-lg m-4" style={{ backgroundColor: design.backgroundColor }}>{block.type} block — click to edit</div>
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {/* Toolbar */}
      {!isEditing && (
        <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5 bg-white border border-gray-200 rounded-lg shadow-lg p-1">
          <div {...attributes} {...listeners} className="p-1.5 cursor-grab hover:bg-gray-100 rounded" title="Drag"><GripVertical className="w-3.5 h-3.5 text-gray-500" /></div>
          {!isFirst && <button onClick={onMoveUp} className="p-1.5 hover:bg-gray-100 rounded" title="Move Up"><ArrowUp className="w-3.5 h-3.5 text-gray-500" /></button>}
          {!isLast && <button onClick={onMoveDown} className="p-1.5 hover:bg-gray-100 rounded" title="Move Down"><ArrowDown className="w-3.5 h-3.5 text-gray-500" /></button>}
          <button onClick={() => onEditBlock(block.id)} className="p-1.5 hover:bg-purple-100 rounded" title="Edit"><Type className="w-3.5 h-3.5 text-purple-600" /></button>
          <button onClick={onDuplicate} className="p-1.5 hover:bg-blue-100 rounded" title="Duplicate"><Copy className="w-3.5 h-3.5 text-blue-500" /></button>
          <button onClick={() => onDelete(block.id)} className="p-1.5 hover:bg-red-100 rounded" title="Delete"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
        </div>
      )}
      {renderBlockPreview()}
    </div>
  )
}

export default function PageBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [blocks, setBlocks] = useState([])
  const [design, setDesign] = useState({ primaryColor: '#7c3aed', backgroundColor: '#ffffff', fontFamily: 'Inter' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingBlock, setEditingBlock] = useState(null)
  const [showBlockLibrary, setShowBlockLibrary] = useState(false)
  const [viewMode, setViewMode] = useState('desktop')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [saveMessage, setSaveMessage] = useState('')

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    try {
      const { data, error } = await supabase.from('funnels').select('*').eq('id', id).single()
      if (error) throw error
      if (data) {
        setFunnel(data)
        if (data.content?.blocks) { setBlocks(data.content.blocks); setDesign(data.content.design || design) }
        else if (data.content?.html) { const converted = parseHTMLToBlocks(data.content.html, data.title); setBlocks(converted) }
        else { setBlocks([{ id: `hero_${Date.now()}`, type: 'hero', content: { heading: data.title || 'Welcome', subheading: 'Edit this to make it yours', buttonText: 'Get Started', buttonLink: '#' } }]) }
        setHistory([data.content?.blocks || blocks])
        setHistoryIndex(0)
      }
    } catch (err) { console.error('Fetch error:', err) }
    setLoading(false)
  }

  function updateBlocks(newBlocks) {
    setBlocks(newBlocks)
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(newBlocks)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  function undo() {
    if (historyIndex > 0) { setHistoryIndex(historyIndex - 1); setBlocks(history[historyIndex - 1]) }
  }

  function redo() {
    if (historyIndex < history.length - 1) { setHistoryIndex(historyIndex + 1); setBlocks(history[historyIndex + 1]) }
  }

  function addBlock(type) {
    const defaultContent = blockLibrary[type]?.default || {}
    updateBlocks([...blocks, { id: `${type}_${Date.now()}`, type, content: JSON.parse(JSON.stringify(defaultContent)) }])
    setShowBlockLibrary(false)
  }

  function updateBlock(blockId, content) {
    updateBlocks(blocks.map(b => b.id === blockId ? { ...b, content: { ...b.content, ...content } } : b))
  }

  function deleteBlock(blockId) { updateBlocks(blocks.filter(b => b.id !== blockId)) }
  function duplicateBlock(blockId) {
    const block = blocks.find(b => b.id === blockId)
    if (block) updateBlocks([...blocks, { ...block, id: `${block.type}_${Date.now()}`, content: JSON.parse(JSON.stringify(block.content)) }])
  }
  function moveBlock(blockId, direction) {
    const idx = blocks.findIndex(b => b.id === blockId)
    if (direction === 'up' && idx > 0) updateBlocks(arrayMove(blocks, idx, idx - 1))
    if (direction === 'down' && idx < blocks.length - 1) updateBlocks(arrayMove(blocks, idx, idx + 1))
  }

  function handleDragEnd(event) {
    const { active, over } = event
    if (active.id !== over?.id) {
      const oldIndex = blocks.findIndex(b => b.id === active.id)
      const newIndex = blocks.findIndex(b => b.id === over?.id)
      updateBlocks(arrayMove(blocks, oldIndex, newIndex))
    }
  }

  async function handleSave() {
    setSaving(true)
    setSaveMessage('')
    try {
      const { error } = await supabase.from('funnels').update({ content: { blocks, design } }).eq('id', id)
      if (error) throw error
      setSaveMessage('✅ Changes saved!')
    } catch (err) { setSaveMessage('❌ Error: ' + err.message) }
    setSaving(false)
    setTimeout(() => setSaveMessage(''), 3000)
  }

  const viewModeWidth = viewMode === 'mobile' ? 'max-w-sm' : viewMode === 'tablet' ? 'max-w-2xl' : 'max-w-6xl'

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div></div>
  if (!funnel) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><p className="text-gray-500">Funnel not found</p><Button onClick={() => navigate('/funnels')} className="mt-4 bg-purple-600 text-white">Go Back</Button></div></div>

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm z-20">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <Layout className="w-5 h-5 text-purple-600" />
            <h2 className="font-bold text-gray-800">Page Builder</h2>
          </div>
          <p className="text-xs text-gray-500 truncate">{funnel.title}</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Design Panel */}
          <div className="bg-gray-50 rounded-xl p-3">
            <h3 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2"><Palette className="w-4 h-4 text-purple-500" /> Design</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600">Primary Color</label>
                <input type="color" value={design.primaryColor} onChange={(e) => setDesign({...design, primaryColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer border-0" />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600">Background</label>
                <input type="color" value={design.backgroundColor} onChange={(e) => setDesign({...design, backgroundColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer border-0" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Font</label>
                <select value={design.fontFamily} onChange={(e) => setDesign({...design, fontFamily: e.target.value})} className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs text-gray-700">
                  <option>Inter</option><option>Roboto</option><option>Poppins</option><option>Montserrat</option>
                </select>
              </div>
            </div>
          </div>

          {/* Blocks */}
          <div>
            <Button onClick={() => setShowBlockLibrary(!showBlockLibrary)} size="sm" className="w-full bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" /> Add Block
            </Button>
            {showBlockLibrary && (
              <div className="mt-2 bg-white border border-gray-200 rounded-xl p-3 shadow-lg">
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(blockLibrary).map(([key, block]) => (
                    <button key={key} onClick={() => addBlock(key)} className="flex items-center gap-2 p-2 rounded-lg hover:bg-purple-50 transition text-sm text-gray-700">
                      <span className="text-lg">{block.icon}</span><span>{block.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 border-t border-gray-200 space-y-2">
          {saveMessage && <p className={`text-xs text-center ${saveMessage.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>{saveMessage}</p>}
          <Button onClick={handleSave} disabled={saving} size="sm" className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Save className="w-3.5 h-3.5 mr-2" />{saving ? 'Saving...' : 'Publish'}
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <button onClick={undo} disabled={historyIndex <= 0} className="p-1.5 hover:bg-gray-100 rounded disabled:opacity-30" title="Undo"><Undo2 className="w-4 h-4 text-gray-600" /></button>
            <button onClick={redo} disabled={historyIndex >= history.length - 1} className="p-1.5 hover:bg-gray-100 rounded disabled:opacity-30" title="Redo"><Redo2 className="w-4 h-4 text-gray-600" /></button>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setViewMode('mobile')} className={`p-1.5 rounded ${viewMode === 'mobile' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`} title="Mobile"><Smartphone className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('tablet')} className={`p-1.5 rounded ${viewMode === 'tablet' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`} title="Tablet"><Tablet className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('desktop')} className={`p-1.5 rounded ${viewMode === 'desktop' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`} title="Desktop"><Monitor className="w-4 h-4" /></button>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.open(`/funnel/${funnel.slug}`, '_blank')} className="border-gray-300 text-gray-600"><Eye className="w-3.5 h-3.5 mr-1" /> Preview</Button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center bg-gray-200/50">
          <div className={`w-full ${viewModeWidth} bg-white shadow-xl rounded-lg overflow-hidden min-h-full transition-all`} style={{ fontFamily: design.fontFamily }}>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                {blocks.map((block, idx) => (
                  <SortableBlock key={block.id} block={block} onUpdate={updateBlock} onDelete={deleteBlock} onEditBlock={setEditingBlock} editingBlock={editingBlock} onDuplicate={() => duplicateBlock(block.id)} onMoveUp={() => moveBlock(block.id, 'up')} onMoveDown={() => moveBlock(block.id, 'down')} isFirst={idx === 0} isLast={idx === blocks.length - 1} design={design} viewMode={viewMode} />
                ))}
              </SortableContext>
            </DndContext>
            {blocks.length === 0 && (
              <div className="text-center py-32">
                <Layout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-4">Start building your page</p>
                <Button onClick={() => setShowBlockLibrary(true)} className="bg-purple-600 text-white"><Plus className="w-4 h-4 mr-2" /> Add First Block</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}