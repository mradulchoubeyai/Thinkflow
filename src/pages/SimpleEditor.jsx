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
  const [design, setDesign] = useState({
    primaryColor: '#7c3aed',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter'
  })
  const editorRef = useRef(null)
  const [isInitialLoad, setIsInitialLoad] = useState(true)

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
        setEditorContent(data.content.design_html)
      } else if (data.content?.html) {
        setEditorContent(data.content.html)
      } else {
        // Create simple default page
        setEditorContent(`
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

  // Function to set editor content without triggering reflow
  function setEditorContent(html) {
    if (editorRef.current) {
      editorRef.current.innerHTML = html
    }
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
      
      document.execCommand('insertImage', false, publicUrl)
      editorRef.current?.focus()
    }
    input.click()
  }

  function handleAddLink() {
    const url = prompt('Enter URL:', 'https://')
    if (url) {
      document.execCommand('createLink', false, url)
      editorRef.current?.focus()
    }
  }

  function handleRemoveFormat() {
    document.execCommand('removeFormat', false, null)
    editorRef.current?.focus()
  }

  async function handleSave() {
    setSaving(true)
    const currentHtml = editorRef.current?.innerHTML || ''
    
    const cleanedHtml = currentHtml.replace(/<font[^>]*>/g, '').replace(/<\/font>/g, '')
    
    const { error } = await supabase
      .from('funnels')
      .update({
        content: {
          design_html: cleanedHtml,
          design: {
            primaryColor: design.primaryColor,
            backgroundColor: design.backgroundColor,
            fontFamily: design.fontFamily
          }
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

  // Handle keyboard shortcuts and prevent unwanted behaviors
  useEffect(() => {
    if (!editorRef.current) return
    
    const handleKeyDown = (e) => {
      // Prevent default for certain shortcuts to avoid page refresh
      if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault()
        handleSave()
      }
    }
    
    const editor = editorRef.current
    editor.addEventListener('keydown', handleKeyDown)
    
    return () => {
      editor.removeEventListener('keydown', handleKeyDown)
    }
  }, [id, design])

  // Focus and set cursor position after loading
  useEffect(() => {
    if (!loading && editorRef.current && isInitialLoad) {
      // Save scroll position
      const scrollY = window.scrollY
      editorRef.current.focus()
      // Restore scroll position
      window.scrollTo(0, scrollY)
      setIsInitialLoad(false)
    }
  }, [loading, isInitialLoad])

  if (loading) return <div className="p-8 text-center text-purple-300">Loading editor...</div>

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200 shadow-sm p-2 flex flex-wrap items-center gap-1 sticky top-0 z-10 flex-shrink-0">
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
          <button className="p-1.5 hover:bg-purple-100 rounded flex items-center gap-1 transition" title="Text Color" onClick={() => {
            const color = prompt('Enter color code (e.g., #7c3aed, red, blue):', design.primaryColor)
            if (color) {
              execCommand('foreColor', color)
            }
          }}>
            <Palette className="w-4 h-4 text-purple-600" />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: design.primaryColor }}></div>
          </button>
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

      {/* Editable Canvas - Fixed scrolling */}
      <div 
        className="flex-1 overflow-auto p-8"
        style={{ backgroundColor: design.backgroundColor }}
      >
        <div className="max-w-5xl mx-auto py-4">
          {/* Instruction banner */}
          <div className="bg-purple-100 border border-purple-300 rounded-lg p-3 mb-4 text-sm text-purple-800 flex items-center gap-2">
            <Type className="w-4 h-4" />
            <span>💡 Tip: Click anywhere to edit text. Select text to format using the toolbar above. Press Ctrl+S to save.</span>
          </div>
          
          <div 
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="bg-white shadow-xl rounded-xl p-8 min-h-[60vh] focus:outline-none prose prose-lg max-w-none border border-purple-100"
            style={{ fontFamily: design.fontFamily }}
            onInput={() => {
              // Just update on input, no state change needed to avoid re-render
            }}
            onBlur={(e) => {
              // Update content on blur (optional)
              const currentHtml = e.currentTarget.innerHTML
              // You could auto-save here if needed
            }}
          />
        </div>
      </div>
    </div>
  )
}