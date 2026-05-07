import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Plus, Trash2, GripVertical, Type, Image, Palette, Layout, X } from 'lucide-react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Function to convert AI-generated HTML to blocks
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
    content: {
      content: html.replace(/<[^>]*>/g, ' ').substring(0, 500)
    }
  })
  
  blocks.push({
    id: `cta_${Date.now() + 2}`,
    type: 'cta',
    content: {
      heading: 'Ready to Get Started?',
      buttonText: 'Sign Up Now',
      buttonLink: '#'
    }
  })
  
  return blocks
}

const blockLibrary = {
  hero: { name: 'Hero Section', icon: '🎯', default: { type: 'hero', heading: 'New Hero Section', subheading: 'Edit this text', buttonText: 'Get Started', buttonLink: '#', image: null } },
  features: { name: 'Features Grid', icon: '✨', default: { type: 'features', items: [{ title: 'Feature 1', description: 'Describe your feature' }] } },
  testimonial: { name: 'Testimonial', icon: '💬', default: { type: 'testimonial', quote: 'This is amazing!', author: 'Happy Customer' } },
  cta: { name: 'Call to Action', icon: '🎯', default: { type: 'cta', heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } },
  text: { name: 'Text Block', icon: '📝', default: { type: 'text', content: 'Edit this text to add your content...' } },
  image: { name: 'Image Block', icon: '🖼️', default: { type: 'image', imageUrl: '', caption: '' } },
  spacer: { name: 'Spacer', icon: '⬜', default: { type: 'spacer', height: 60 } },
}

function SortableBlock({ block, onUpdate, onDelete, onEditBlock, editingBlock, design }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const [localContent, setLocalContent] = useState(block.content)
  const [isEditing, setIsEditing] = useState(editingBlock === block.id)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setIsEditing(editingBlock === block.id)
  }, [editingBlock])

  async function uploadImage(e) {
    const file = e.target.files[0]
    if (!file) return
    
    setUploading(true)
    const fileName = `${Date.now()}_${file.name}`
    const { data, error } = await supabase.storage
      .from('funnel-images')
      .upload(fileName, file)
    
    if (error) {
      alert('Upload failed: ' + error.message)
    } else {
      const { data: { publicUrl } } = supabase.storage
        .from('funnel-images')
        .getPublicUrl(fileName)
      setLocalContent({...localContent, imageUrl: publicUrl})
    }
    setUploading(false)
  }

  function handleSave() {
    onUpdate(block.id, localContent)
    onEditBlock(null)
  }

  function renderEditor() {
    switch(block.type) {
      case 'hero':
        return (
          <div className="space-y-3 p-4 bg-purple-50 rounded-lg">
            <input
              type="text"
              value={localContent.heading || ''}
              onChange={(e) => setLocalContent({...localContent, heading: e.target.value})}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Heading"
            />
            <input
              type="text"
              value={localContent.subheading || ''}
              onChange={(e) => setLocalContent({...localContent, subheading: e.target.value})}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Subheading"
            />
            <input
              type="text"
              value={localContent.buttonText || ''}
              onChange={(e) => setLocalContent({...localContent, buttonText: e.target.value})}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Button Text"
            />
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-purple-600 text-purple-700 hover:bg-purple-50">Cancel</Button>
            </div>
          </div>
        )
      case 'image':
        return (
          <div className="space-y-3 p-4 bg-purple-50 rounded-lg">
            {localContent.imageUrl && (
              <img src={localContent.imageUrl} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
            )}
            <div className="flex gap-2">
              <label className="flex-1 cursor-pointer">
                <div className="bg-purple-600 text-white text-center py-2 rounded-lg hover:bg-purple-700 transition">
                  {uploading ? 'Uploading...' : 'Upload Image'}
                </div>
                <input type="file" accept="image/*" onChange={uploadImage} className="hidden" disabled={uploading} />
              </label>
            </div>
            <input
              type="text"
              value={localContent.caption || ''}
              onChange={(e) => setLocalContent({...localContent, caption: e.target.value})}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Image caption (optional)"
            />
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-purple-600 text-purple-700 hover:bg-purple-50">Cancel</Button>
            </div>
          </div>
        )
      case 'text':
        return (
          <div className="space-y-3 p-4 bg-purple-50 rounded-lg">
            <textarea
              value={localContent.content || ''}
              onChange={(e) => setLocalContent({...localContent, content: e.target.value})}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={4}
              placeholder="Enter your text here..."
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-purple-600 text-purple-700 hover:bg-purple-50">Cancel</Button>
            </div>
          </div>
        )
      default:
        return (
          <div className="space-y-3 p-4 bg-purple-50 rounded-lg">
            <textarea
              value={JSON.stringify(localContent, null, 2)}
              onChange={(e) => {
                try { setLocalContent(JSON.parse(e.target.value)) } catch(e) {}
              }}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 h-40 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} className="bg-purple-600 text-white hover:bg-purple-700">Save</Button>
              <Button size="sm" variant="outline" onClick={() => onEditBlock(null)} className="border-purple-600 text-purple-700 hover:bg-purple-50">Cancel</Button>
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
          <div className="text-center py-16">
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: design.primaryColor }}>
              {block.content.heading}
            </h1>
            <p className="text-xl text-gray-600 mt-4">{block.content.subheading}</p>
            <button className="mt-6 px-6 py-2 rounded-lg text-white transition" style={{ backgroundColor: design.primaryColor }}>
              {block.content.buttonText}
            </button>
          </div>
        )
      case 'image':
        return (
          <div className="py-8 text-center">
            {block.content.imageUrl ? (
              <img src={block.content.imageUrl} alt={block.content.caption} className="max-w-full h-auto mx-auto rounded-lg shadow-md" />
            ) : (
              <div className="bg-purple-50 rounded-lg p-12 text-center border-2 border-dashed border-purple-300">
                <Image className="w-12 h-12 mx-auto text-purple-400 mb-2" />
                <p className="text-purple-500">Click edit to add an image</p>
              </div>
            )}
            {block.content.caption && <p className="text-sm text-purple-500 mt-2">{block.content.caption}</p>}
          </div>
        )
      case 'features':
        return (
          <div className="grid md:grid-cols-3 gap-6 py-12">
            {block.content.items?.map((item, idx) => (
              <div key={idx} className="text-center p-6 bg-white rounded-xl shadow-sm border border-purple-100">
                <div className="text-4xl mb-3">✨</div>
                <h3 className="text-xl font-semibold text-gray-800">{item.title}</h3>
                <p className="text-gray-600 mt-2">{item.description}</p>
              </div>
            ))}
          </div>
        )
      case 'cta':
        return (
          <div className="text-center py-16 bg-purple-50 rounded-xl">
            <h2 className="text-3xl font-bold text-gray-800">{block.content.heading}</h2>
            <button className="mt-6 px-8 py-3 rounded-lg text-white transition" style={{ backgroundColor: design.primaryColor }}>
              {block.content.buttonText}
            </button>
          </div>
        )
      case 'text':
        return (
          <div className="py-8">
            <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: block.content.content?.replace(/\n/g, '<br/>') }} />
          </div>
        )
      case 'spacer':
        return <div style={{ height: block.content.height }} />
      default:
        return <div className="p-4 border border-purple-200 rounded-lg text-purple-500">{block.type} block</div>
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group border-2 border-transparent hover:border-purple-300 rounded-lg transition">
      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-white border border-purple-200 rounded-lg shadow-lg flex items-center gap-1 opacity-0 group-hover:opacity-100 transition z-10">
        <div {...attributes} {...listeners} className="p-1 cursor-grab hover:bg-purple-100 rounded">
          <GripVertical className="w-4 h-4 text-purple-600" />
        </div>
        <button onClick={() => onEditBlock(block.id)} className="p-1 hover:bg-purple-100 rounded">
          <Type className="w-4 h-4 text-purple-600" />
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
        
        if (data.content && data.content.blocks) {
          setBlocks(data.content.blocks)
          setDesign(data.content.design || {
            primaryColor: '#7c3aed',
            backgroundColor: '#ffffff',
            fontFamily: 'Inter'
          })
        } 
        else if (data.content && data.content.html) {
          const convertedBlocks = parseHTMLToBlocks(data.content.html, data.title)
          setBlocks(convertedBlocks)
        }
        else {
          setBlocks([
            { id: `hero_${Date.now()}`, type: 'hero', content: { heading: data.title || 'Welcome', subheading: 'Edit this text to make it yours', buttonText: 'Get Started', buttonLink: '#' } },
            { id: `text_${Date.now() + 1}`, type: 'text', content: { content: 'Welcome to your new funnel! Use the visual editor to customize everything.' } },
            { id: `cta_${Date.now() + 2}`, type: 'cta', content: { heading: 'Ready to Get Started?', buttonText: 'Sign Up', buttonLink: '#' } }
          ])
        }
      }
    } catch (err) {
      console.error('Error fetching funnel:', err)
    } finally {
      setLoading(false)
    }
  }

  async function addBlock(type) {
    const defaultContent = blockLibrary[type]?.default || {}
    const newBlock = {
      id: `${type}_${Date.now()}`,
      type: type,
      content: JSON.parse(JSON.stringify(defaultContent))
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
      alert('✨ Changes saved successfully!')
    } catch (err) {
      alert('Error saving: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-600">Loading page builder...</p>
        </div>
      </div>
    )
  }

  if (!funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="text-center">
          <p className="text-red-500">Funnel not found</p>
          <Button onClick={() => navigate('/funnels')} className="mt-4 bg-purple-600 text-white hover:bg-purple-700">Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      {/* Left Sidebar */}
      <div className="w-80 bg-white/80 backdrop-blur-sm border-r border-purple-200 flex flex-col">
        <div className="p-4 border-b border-purple-200">
          <h2 className="font-bold text-lg text-purple-800">Page Builder</h2>
          <p className="text-sm text-purple-600">Editing: {funnel.title}</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <h3 className="font-medium mb-3 flex items-center gap-2 text-purple-800"><Palette className="w-4 h-4" /> Design</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm block mb-1 text-purple-700">Primary Color</label>
                <input
                  type="color"
                  value={design.primaryColor}
                  onChange={(e) => setDesign({...design, primaryColor: e.target.value})}
                  className="w-full h-10 rounded border border-purple-300 cursor-pointer"
                />
              </div>
              <div>
                <label className="text-sm block mb-1 text-purple-700">Background Color</label>
                <input
                  type="color"
                  value={design.backgroundColor}
                  onChange={(e) => setDesign({...design, backgroundColor: e.target.value})}
                  className="w-full h-10 rounded border border-purple-300 cursor-pointer"
                />
              </div>
              <div>
                <label className="text-sm block mb-1 text-purple-700">Font Family</label>
                <select
                  value={design.fontFamily}
                  onChange={(e) => setDesign({...design, fontFamily: e.target.value})}
                  className="w-full border border-purple-300 rounded-lg px-2 py-1 text-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Montserrat">Montserrat</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <Button onClick={() => setShowBlockLibrary(!showBlockLibrary)} className="w-full bg-purple-600 text-white hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" /> Add Block
            </Button>
          </div>

          {showBlockLibrary && (
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-sm text-purple-800">Blocks</h4>
                <button onClick={() => setShowBlockLibrary(false)} className="text-purple-500 hover:text-purple-700"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(blockLibrary).map(([key, block]) => (
                  <button key={key} onClick={() => addBlock(key)} className="flex items-center gap-2 p-2 bg-white rounded border border-purple-200 hover:border-purple-400 transition text-purple-800">
                    <span className="text-xl">{block.icon}</span>
                    <span className="text-sm">{block.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-purple-200">
          <Button onClick={handleSave} disabled={saving} className="w-full bg-purple-600 text-white hover:bg-purple-700">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Publish Changes'}
          </Button>
        </div>
      </div>

      {/* Right Canvas */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200 p-3 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Layout className="w-5 h-5 text-purple-600" />
            <span className="font-medium text-purple-800">Live Canvas</span>
          </div>
          <Button variant="outline" onClick={() => window.open(`/funnel/${funnel.slug}`, '_blank')} className="border-purple-300 text-purple-700 hover:bg-purple-50">
            <Eye className="w-4 h-4 mr-2" /> Preview
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: design.backgroundColor, fontFamily: design.fontFamily }}>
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
                <p className="text-purple-500 mb-4">No blocks yet. Add a block to start building.</p>
                <Button onClick={() => setShowBlockLibrary(true)} className="bg-purple-600 text-white hover:bg-purple-700">Add Your First Block</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 