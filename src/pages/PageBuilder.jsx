import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Plus, Trash2, GripVertical, Type, Image, Palette, Layout, Code, X } from 'lucide-react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Block Library
const blockLibrary = {
  hero: { name: 'Hero Section', icon: '🎯', default: { type: 'hero', heading: 'New Hero Section', subheading: 'Edit this text', buttonText: 'Get Started', buttonLink: '#', image: null } },
  features: { name: 'Features Grid', icon: '✨', default: { type: 'features', items: [{ title: 'Feature 1', description: 'Describe your feature' }] } },
  testimonial: { name: 'Testimonial', icon: '💬', default: { type: 'testimonial', quote: 'This is amazing!', author: 'Happy Customer' } },
  cta: { name: 'Call to Action', icon: '🎯', default: { type: 'cta', heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } },
  text: { name: 'Text Block', icon: '📝', default: { type: 'text', content: 'Edit this text to add your content...' } },
  image: { name: 'Image Block', icon: '🖼️', default: { type: 'image', imageUrl: null, caption: '' } },
  spacer: { name: 'Spacer', icon: '⬜', default: { type: 'spacer', height: 60 } },
  columns: { name: 'Two Columns', icon: '📐', default: { type: 'columns', columns: [{ content: 'Left column' }, { content: 'Right column' }] } }
}

function SortableBlock({ block, index, onUpdate, onDelete, onEditBlock, editingBlock, design }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const [localContent, setLocalContent] = useState(block.content)
  const [isEditing, setIsEditing] = useState(editingBlock === block.id)

  useEffect(() => {
    setIsEditing(editingBlock === block.id)
  }, [editingBlock])

  function handleSave() {
    onUpdate(block.id, localContent)
    onEditBlock(null)
  }

  function renderEditor() {
    switch(block.type) {
      case 'hero':
        return (
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <input
              type="text"
              value={localContent.heading || ''}
              onChange={(e) => setLocalContent({...localContent, heading: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Heading"
            />
            <input
              type="text"
              value={localContent.subheading || ''}
              onChange={(e) => setLocalContent({...localContent, subheading: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Subheading"
            />
            <input
              type="text"
              value={localContent.buttonText || ''}
              onChange={(e) => setLocalContent({...localContent, buttonText: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Button Text"
            />
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)}>Cancel</Button>
            </div>
          </div>
        )
      case 'text':
        return (
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <textarea
              value={localContent.content || ''}
              onChange={(e) => setLocalContent({...localContent, content: e.target.value})}
              className="w-full border rounded px-3 py-2 h-32"
              placeholder="Enter your text here..."
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)}>Cancel</Button>
            </div>
          </div>
        )
      default:
        return (
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <textarea
              value={JSON.stringify(localContent, null, 2)}
              onChange={(e) => {
                try { setLocalContent(JSON.parse(e.target.value)) } catch(e) {}
              }}
              className="w-full border rounded px-3 py-2 h-40 font-mono text-sm"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)}>Cancel</Button>
            </div>
          </div>
        )
    }
  }

  function renderBlock() {
    if (isEditing) {
      return (
        <div className="border-2 border-purple-500 rounded-lg p-2 bg-white">
          {renderEditor()}
        </div>
      )
    }

    switch(block.type) {
      case 'hero':
        return (
          <div className="text-center py-16" style={{ backgroundColor: design?.backgroundColor || '#ffffff' }}>
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: design?.primaryColor || '#7c3aed' }}>
              {block.content.heading || 'Hero Section'}
            </h1>
            <p className="text-xl text-gray-600 mt-4">{block.content.subheading || 'Edit this text'}</p>
            <button className="mt-6 px-6 py-2 rounded-lg text-white transition" style={{ backgroundColor: design?.primaryColor || '#7c3aed' }}>
              {block.content.buttonText || 'Get Started'}
            </button>
          </div>
        )
      case 'features':
        return (
          <div className="grid md:grid-cols-3 gap-6 py-12">
            {block.content.items?.map((item, idx) => (
              <div key={idx} className="text-center p-6 bg-white rounded-xl shadow-sm">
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
            <h2 className="text-3xl font-bold">{block.content.heading}</h2>
            <button className="mt-6 px-8 py-3 rounded-lg text-white" style={{ backgroundColor: design?.primaryColor || '#7c3aed' }}>
              {block.content.buttonText}
            </button>
          </div>
        )
      case 'text':
        return (
          <div className="py-8">
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: block.content.content?.replace(/\n/g, '<br/>') || '' }} />
          </div>
        )
      case 'spacer':
        return <div style={{ height: block.content.height || 60 }} />
      default:
        return <div className="p-4 border rounded-lg text-gray-500">{block.type} block</div>
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group border-2 border-transparent hover:border-purple-300 rounded-lg transition">
      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-white border rounded-lg shadow-lg flex items-center gap-1 opacity-0 group-hover:opacity-100 transition z-10">
        <div {...attributes} {...listeners} className="p-1 cursor-grab hover:bg-gray-100 rounded">
          <GripVertical className="w-4 h-4 text-gray-500" />
        </div>
        <button onClick={() => onEditBlock(block.id)} className="p-1 hover:bg-gray-100 rounded">
          <Type className="w-4 h-4 text-gray-500" />
        </button>
        <button onClick={() => onDelete(block.id)} className="p-1 hover:bg-red-100 rounded">
          <Trash2 className="w-4 h-4 text-red-500" />
        </button>
      </div>
      
      {renderBlock()}
    </div>
  )
}

export default function PageBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [blocks, setBlocks] = useState([])
  const [design, setDesign] = useState({
    primaryColor: '#7c3aed',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingBlock, setEditingBlock] = useState(null)
  const [showBlockLibrary, setShowBlockLibrary] = useState(false)

  useEffect(() => {
    fetchFunnel()
  }, [id])

  async function fetchFunnel() {
    try {
      const { data, error } = await supabase
        .from('funnels')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      
      if (data) {
        setFunnel(data)
        
        // Load existing content or create default
        let content = data.content
        if (content && content.blocks && content.blocks.length > 0) {
          setBlocks(content.blocks)
          setDesign(content.design || {
            primaryColor: '#7c3aed',
            backgroundColor: '#ffffff',
            fontFamily: 'Inter'
          })
        } else {
          // Create default blocks
          setBlocks([
            { id: `hero_${Date.now()}`, type: 'hero', content: { heading: data.title || 'Welcome', subheading: 'Edit this text to make it yours', buttonText: 'Get Started', buttonLink: '#' } },
            { id: `features_${Date.now()}`, type: 'features', content: { items: [{ title: 'Feature 1', description: 'Describe your feature' }] } },
            { id: `cta_${Date.now()}`, type: 'cta', content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } }
          ])
        }
      }
    } catch (err) {
      console.error('Error fetching funnel:', err)
    } finally {
      setLoading(false)
    }
  }

  function addBlock(type) {
    const defaultContent = blockLibrary[type]?.default || {}
    const newBlock = {
      id: `${type}_${Date.now()}`,
      type: type,
      content: defaultContent
    }
    setBlocks([...blocks, newBlock])
    setShowBlockLibrary(false)
  }

  function updateBlock(blockId, content) {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, content: { ...b.content, ...content } } : b))
  }

  function deleteBlock(blockId) {
    setBlocks(prev => prev.filter(b => b.id !== blockId))
  }

  function handleDragEnd(event) {
    const { active, over } = event
    if (active.id !== over?.id) {
      const oldIndex = blocks.findIndex(b => b.id === active.id)
      const newIndex = blocks.findIndex(b => b.id === over?.id)
      setBlocks(arrayMove(blocks, oldIndex, newIndex))
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('funnels')
        .update({
          content: {
            blocks: blocks,
            design: design
          }
        })
        .eq('id', id)
      
      if (error) throw error
      alert('Saved successfully!')
    } catch (err) {
      alert('Error saving: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-300">Loading page builder...</p>
        </div>
      </div>
    )
  }

  if (!funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">Funnel not found</p>
          <Button onClick={() => navigate('/funnels')} className="mt-4">Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar - Design Controls */}
      <div className="w-80 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-bold text-lg">Page Builder</h2>
          <p className="text-sm text-gray-500">Editing: {funnel.title}</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Theme Settings */}
          <div>
            <h3 className="font-medium mb-3 flex items-center gap-2"><Palette className="w-4 h-4" /> Theme</h3>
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
                </select>
              </div>
            </div>
          </div>

          {/* Add Block Button */}
          <div>
            <Button 
              onClick={() => setShowBlockLibrary(!showBlockLibrary)} 
              className="w-full bg-purple-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Block
            </Button>
          </div>

          {/* Block Library */}
          {showBlockLibrary && (
            <div className="bg-gray-50 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-sm">Blocks</h4>
                <button onClick={() => setShowBlockLibrary(false)}><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(blockLibrary).map(([key, block]) => (
                  <button
                    key={key}
                    onClick={() => addBlock(key)}
                    className="flex items-center gap-2 p-2 bg-white rounded border hover:border-purple-400 transition text-left"
                  >
                    <span className="text-xl">{block.icon}</span>
                    <span className="text-sm">{block.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="p-4 border-t">
          <Button onClick={handleSave} disabled={saving} className="w-full bg-purple-600 text-white">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Publish Changes'}
          </Button>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white border-b p-3 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Layout className="w-5 h-5 text-gray-500" />
            <span className="font-medium">Live Canvas</span>
          </div>
          <Button variant="outline" onClick={() => window.open(`/funnel/${funnel?.slug}`, '_blank')}>
            <Eye className="w-4 h-4 mr-2" /> Preview
          </Button>
        </div>

        {/* Canvas */}
        <div 
          className="flex-1 overflow-y-auto p-6"
          style={{ 
            backgroundColor: design.backgroundColor,
            fontFamily: design.fontFamily
          }}
        >
          <div className="max-w-5xl mx-auto">
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                {blocks.map((block) => (
                  <SortableBlock
                    key={block.id}
                    block={block}
                    onUpdate={updateBlock}
                    onDelete={deleteBlock}
                    onEditBlock={setEditingBlock}
                    editingBlock={editingBlock}
                    design={design}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {blocks.length === 0 && (
              <div className="text-center py-20">
                <p className="text-gray-500 mb-4">No blocks yet. Add a block to start building your page.</p>
                <Button onClick={() => setShowBlockLibrary(true)}>Add Your First Block</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}