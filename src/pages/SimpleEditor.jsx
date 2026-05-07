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
  const [editorHtml, setEditorHtml] = useState('')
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
    try {
      console.log('Fetching funnel with ID:', id)
      const { data, error } = await supabase
        .from('funnels')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      
      console.log('Funnel data received:', data)
      console.log('Funnel content:', data.content)
      
      if (data) {
        setFunnel(data)
        
        // Extract HTML content
        let htmlContent = ''
        
        // Check for design_html (saved from Simple Editor)
        if (data.content?.design_html && data.content.design_html.trim() !== '') {
          console.log('✅ Using design_html from Simple Editor save')
          htmlContent = data.content.design_html
        }
        // Check for AI-generated HTML
        else if (data.content?.html && data.content.html.trim() !== '') {
          console.log('✅ Using AI-generated HTML')
          htmlContent = data.content.html
        }
        // Create default
        else {
          console.log('⚠️ No content found, creating default')
          htmlContent = `
            <div style="text-align: center; padding: 60px 20px;">
              <h1 style="font-size: 48px; margin-bottom: 20px;">${data.title || 'Welcome'}</h1>
              <p style="font-size: 20px; color: #666; margin-bottom: 30px;">Click anywhere to edit this text</p>
              <button style="background-color: ${design.primaryColor}; color: white; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer;">
                Get Started
              </button>
            </div>
          `
        }
        
        setEditorHtml(htmlContent)
        
        // Set design if exists
        if (data.content?.design) {
          setDesign(data.content.design)
        }
      }
    } catch (err) {
      console.error('Error fetching funnel:', err)
    } finally {
      setLoading(false)
    }
  }

  // Set editor content after HTML is loaded
  useEffect(() => {
    if (!loading && editorRef.current && editorHtml) {
      console.log('Setting editor content, length:', editorHtml.length)
      editorRef.current.innerHTML = editorHtml
    }
  }, [loading, editorHtml])

  function execCommand(command, value = null) {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
  }

  async function handleImageUpload() {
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
    
    console.log('Saving HTML length:', currentHtml.length)
    
    // First get the current funnel data to preserve existing fields
    const { data: currentFunnel, error: fetchError } = await supabase
      .from('funnels')
      .select('content')
      .eq('id', id)
      .single()
    
    if (fetchError) {
      console.error('Fetch error:', fetchError)
      alert('Error fetching current data: ' + fetchError.message)
      setSaving(false)
      return
    }
    
    // Merge the existing content with the new design_html
    const existingContent = currentFunnel?.content || {}
    
    const updatedContent = {
      ...existingContent,
      design_html: currentHtml,
      design: {
        primaryColor: design.primaryColor,
        backgroundColor: design.backgroundColor,
        fontFamily: design.fontFamily
      }
    }
    
    const { error } = await supabase
      .from('funnels')
      .update({ content: updatedContent })
      .eq('id', id)
    
    if (error) {
      console.error('Save error:', error)
      alert('Error saving: ' + error.message)
    } else {
      console.log('Save successful')
      alert('✨ Changes saved successfully!')
    }
    setSaving(false)
  }

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!editorRef.current) return
    
    const handleKeyDown = (e) => {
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
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-600">Loading editor...</p>
        </div>
      </div>
    )
  }

  if (!funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="text-center">
          <p className="text-red-500">Funnel not found</p>
          <Button onClick={() => navigate('/funnels')} className="mt-4 bg-purple-600 text-white">Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200 shadow-sm p-2 flex flex-wrap items-center gap-1 sticky top-0 z-10 flex-shrink-0">
        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('undo')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Undo">
            <Undo className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={() => execCommand('redo')} className="p-1.5 hover:bg-purple-100 rounded transition" title="Redo">
            <Redo className="w-4 h-4 text-purple-600" />
          </button>
        </div>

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

        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => {
            const color = prompt('Enter color code (e.g., #7c3aed, red, blue):', design.primaryColor)
            if (color) {
              execCommand('foreColor', color)
            }
          }} className="p-1.5 hover:bg-purple-100 rounded flex items-center gap-1 transition" title="Text Color">
            <Palette className="w-4 h-4 text-purple-600" />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: design.primaryColor }}></div>
          </button>
        </div>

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

        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={() => execCommand('formatBlock', '<h1>')} className="p-1.5 hover:bg-purple-100 rounded font-bold text-sm text-purple-700">H1</button>
          <button onClick={() => execCommand('formatBlock', '<h2>')} className="p-1.5 hover:bg-purple-100 rounded font-semibold text-sm text-purple-700">H2</button>
          <button onClick={() => execCommand('formatBlock', '<h3>')} className="p-1.5 hover:bg-purple-100 rounded text-sm text-purple-700">H3</button>
        </div>

        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={handleImageUpload} className="p-1.5 hover:bg-purple-100 rounded transition" title="Insert Image">
            <Image className="w-4 h-4 text-purple-600" />
          </button>
          <button onClick={handleAddLink} className="p-1.5 hover:bg-purple-100 rounded transition" title="Insert Link">
            <LinkIcon className="w-4 h-4 text-purple-600" />
          </button>
        </div>

        <div className="flex items-center gap-1 border-r border-purple-200 pr-2">
          <button onClick={handleRemoveFormat} className="p-1.5 hover:bg-purple-100 rounded transition" title="Clear Formatting">
            <Trash2 className="w-4 h-4 text-purple-600" />
          </button>
        </div>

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
        className="flex-1 overflow-auto p-8"
        style={{ backgroundColor: design.backgroundColor }}
      >
        <div className="max-w-5xl mx-auto py-4">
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
          />
        </div>
      </div>
    </div>
  )
}