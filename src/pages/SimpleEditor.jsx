import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Palette, Type, Image, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Link as LinkIcon, Undo, Redo, Trash2 } from 'lucide-react'

export default function SimpleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [htmlContent, setHtmlContent] = useState('')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [design, setDesign] = useState({
    primaryColor: '#7c3aed',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter'
  })
  const editorRef = useRef(null)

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
      // Load existing content or create default
      if (data.content?.design_html) {
        setHtmlContent(data.content.design_html)
      } else if (data.content?.html) {
        setHtmlContent(data.content.html)
      } else {
        // Create simple default page
        setHtmlContent(`
          <div style="text-align: center; padding: 60px 20px;">
            <h1 style="font-size: 48px; margin-bottom: 20px;">${data.title}</h1>
            <p style="font-size: 20px; color: #666; margin-bottom: 30px;">Click anywhere to edit this text</p>
            <button style="background-color: ${design.primaryColor}; color: white; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer;">
              Get Started
            </button>
          </div>
        `)
      }
      if (data.content?.design) {
        setDesign(data.content.design)
      }
    }
    setLoading(false)
  }

  function execCommand(command, value = null) {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
  }

  function handleImageUpload() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async (e) => {
      const file = e.target.files[0]
      if (!file) return
      
      // Upload to Supabase Storage
      const fileName = `${Date.now()}_${file.name}`
      const { data, error } = await supabase.storage
        .from('funnel-images')
        .upload(fileName, file)
      
      if (error) {
        alert('Upload failed: ' + error.message)
        return
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from('funnel-images')
        .getPublicUrl(fileName)
      
      // Insert image at cursor position
      document.execCommand('insertImage', false, publicUrl)
    }
    input.click()
  }

  function handleAddLink() {
    const url = prompt('Enter URL:', 'https://')
    if (url) {
      document.execCommand('createLink', false, url)
    }
  }

  function handleRemoveFormat() {
    document.execCommand('removeFormat', false, null)
  }

  async function handleSave() {
    setSaving(true)
    const currentHtml = editorRef.current?.innerHTML || htmlContent
    
    // Clean up any weird formatting
    const cleanedHtml = currentHtml.replace(/<font[^>]*>/g, '').replace(/<\/font>/g, '')
    
    const { error } = await supabase
      .from('funnels')
      .update({
        content: {
          design_html: cleanedHtml,
          design: design
        }
      })
      .eq('id', id)
    
    if (error) {
      alert('Error saving: ' + error.message)
    } else {
      alert('✨ Changes saved successfully!')
    }
    setSaving(false)
  }

  // Apply theme colors to the editor content
  useEffect(() => {
    if (editorRef.current) {
      document.execCommand('styleWithCSS', false, true)
    }
  }, [])

  if (loading) return <div className="p-8 text-center text-purple-300">Loading editor...</div>

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      {/* Top Toolbar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200 shadow-sm p-2 flex flex-wrap items-center gap-1 sticky top-0 z-10">
        {/* Undo/Redo */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('undo')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Undo">
            <Undo className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('redo')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Redo">
            <Redo className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        {/* Text Formatting */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('bold')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Bold">
            <Bold className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('italic')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Italic">
            <Italic className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('underline')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Underline">
            <Underline className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        {/* Text Color */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2 relative">
          <button onClick={() => setShowColorPicker(!showColorPicker)} className="p-1.5 hover:bg-purple-100 rounded flex items-center gap-1 transition" title="Text Color">
            <Palette className="w-4 h-4 text-purple-600" />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: design.primaryColor }}></div>
          </button>
          {showColorPicker && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-purple-200 rounded shadow-lg p-2 z-20">
              <input
                type="color"
                value={design.primaryColor}
                onChange={(e) => {
                  setDesign({...design, primaryColor: e.target.value})
                  execCommand('foreColor', e.target.value)
                  setShowColorPicker(false)
                }}
                className="w-32 h-8 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('justifyLeft')} className="p-1.5 hover:bg-purple-100 rounded transition">
            <AlignLeft className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('justifyCenter')} className="p-1.5 hover:bg-purple-100 rounded transition">
            <AlignCenter className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('justifyRight')} className="p-1.5 hover:bg-purple-100 rounded transition">
            <AlignRight className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        {/* Headings */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('formatBlock', '<h1>')} className="p-1.5 hover:bg-purple-100 rounded font-bold text-sm text-purple-700">H1</button>
          <button onClick={() => execCommand('formatBlock', '<h2>')} className="p-1.5 hover:bg-purple-100 rounded font-semibold text-sm text-purple-700">H2</button>
          <button onClick={() => execCommand('formatBlock', '<h3>')} className="p-1.5 hover:bg-purple-100 rounded text-sm text-purple-700">H3</button>
        </div>

        {/* Media */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={handleImageUpload} className="p-1.5 hover:bg-purple-100 rounded transition" title="Insert Image">
            <Image className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={handleAddLink} className="p-1.5 hover:bg-purple-100 rounded transition" title="Insert Link">
            <LinkIcon className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        {/* Clear Format */}
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={handleRemoveFormat} className="p-1.5 hover:bg-purple-100 rounded transition" title="Clear Formatting">
            <Trash2 className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        {/* Style Controls */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-1 bg-purple-50 p-1 rounded-lg">
            <div className="w-5 h-5 rounded border border-purple-300" style={{ backgroundColor: design.backgroundColor }}></div>
            <input
              type="color"
              value={design.backgroundColor}
              onChange={(e) => setDesign({...design, backgroundColor: e.target.value})}
              className="w-6 h-6 rounded border border-purple-300 cursor-pointer"
              title="Background Color"
            />
          </div>
          <select
            value={design.fontFamily}
            onChange={(e) => setDesign({...design, fontFamily: e.target.value})}
            className="border border-purple-300 rounded-lg px-2 py-1 text-sm bg-white text-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="Inter">Inter</option>
            <option value="Roboto">Roboto</option>
            <option value="Poppins">Poppins</option>
            <option value="Arial">Arial</option>
            <option value="Georgia">Georgia</option>
          </select>
          
          <Button onClick={handleSave} disabled={saving} size="sm" className="bg-purple-600 text-white hover:bg-purple-700">
            <Save className="w-4 h-4 mr-1" /> {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.open(`/funnel/${funnel.slug}`, '_blank')} className="border-purple-300 text-purple-700 hover:bg-purple-50">
            <Eye className="w-4 h-4 mr-1" /> Preview
          </Button>
        </div>
      </div>

      {/* Editable Canvas */}
      <div 
        className="flex-1 overflow-y-auto p-8"
        style={{ backgroundColor: design.backgroundColor }}
      >
        <div className="max-w-5xl mx-auto">
          {/* Instruction banner */}
          <div className="bg-purple-100 border border-purple-300 rounded-lg p-3 mb-4 text-sm text-purple-800 flex items-center gap-2">
            <Type className="w-4 h-4" />
            <span>💡 Tip: Click anywhere to edit text. Select text to format using the toolbar above.</span>
          </div>
          
          <div 
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="bg-white shadow-xl rounded-xl p-8 min-h-[70vh] focus:outline-none prose prose-lg max-w-none border border-purple-100"
            style={{ fontFamily: design.fontFamily }}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
            onInput={(e) => setHtmlContent(e.currentTarget.innerHTML)}
          />
        </div>
      </div>
    </div>
  )
}