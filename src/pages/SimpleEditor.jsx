import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Save, Eye, Palette, Type, Image, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from 'lucide-react'

export default function SimpleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [htmlContent, setHtmlContent] = useState('')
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
      if (data.content?.html) {
        setHtmlContent(data.content.html)
      } else if (data.content?.design_html) {
        setHtmlContent(data.content.design_html)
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

  async function handleSave() {
    setSaving(true)
    const currentHtml = editorRef.current?.innerHTML || htmlContent
    
    const { error } = await supabase
      .from('funnels')
      .update({
        content: {
          design_html: currentHtml,
          design: design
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
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Top Toolbar - Like Word/Google Docs */}
      <div className="bg-white border-b shadow-sm p-2 flex flex-wrap items-center gap-2 sticky top-0 z-10">
        <div className="flex items-center gap-1 border-r pr-3">
          <button onClick={() => execCommand('bold')} className="p-2 hover:bg-gray-100 rounded" title="Bold">
            <Bold className="w-4 h-4" />
          </button>
          <button onClick={() => execCommand('italic')} className="p-2 hover:bg-gray-100 rounded" title="Italic">
            <Italic className="w-4 h-4" />
          </button>
          <button onClick={() => execCommand('underline')} className="p-2 hover:bg-gray-100 rounded" title="Underline">
            <Underline className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-1 border-r pr-3">
          <button onClick={() => execCommand('justifyLeft')} className="p-2 hover:bg-gray-100 rounded">
            <AlignLeft className="w-4 h-4" />
          </button>
          <button onClick={() => execCommand('justifyCenter')} className="p-2 hover:bg-gray-100 rounded">
            <AlignCenter className="w-4 h-4" />
          </button>
          <button onClick={() => execCommand('justifyRight')} className="p-2 hover:bg-gray-100 rounded">
            <AlignRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-1 border-r pr-3">
          <button onClick={() => execCommand('formatBlock', '<h1>')} className="p-2 hover:bg-gray-100 rounded text-sm">H1</button>
          <button onClick={() => execCommand('formatBlock', '<h2>')} className="p-2 hover:bg-gray-100 rounded text-sm">H2</button>
          <button onClick={() => execCommand('formatBlock', '<h3>')} className="p-2 hover:bg-gray-100 rounded text-sm">H3</button>
        </div>
        
        <div className="flex items-center gap-1 border-r pr-3">
          <button onClick={handleImageUpload} className="p-2 hover:bg-gray-100 rounded" title="Insert Image">
            <Image className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-1">
            <Palette className="w-4 h-4 text-gray-500" />
            <input
              type="color"
              value={design.primaryColor}
              onChange={(e) => setDesign({...design, primaryColor: e.target.value})}
              className="w-8 h-8 rounded border cursor-pointer"
              title="Primary Color"
            />
            <input
              type="color"
              value={design.backgroundColor}
              onChange={(e) => setDesign({...design, backgroundColor: e.target.value})}
              className="w-8 h-8 rounded border cursor-pointer"
              title="Background Color"
            />
          </div>
          <select
            value={design.fontFamily}
            onChange={(e) => setDesign({...design, fontFamily: e.target.value})}
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="Inter">Inter</option>
            <option value="Roboto">Roboto</option>
            <option value="Poppins">Poppins</option>
            <option value="Arial">Arial</option>
          </select>
          <Button onClick={handleSave} disabled={saving} size="sm" className="bg-purple-600 text-white">
            <Save className="w-4 h-4 mr-1" /> Save
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.open(`/funnel/${funnel.slug}`, '_blank')}>
            <Eye className="w-4 h-4 mr-1" /> Preview
          </Button>
        </div>
      </div>

      {/* Editable Canvas - Like a Word Document */}
      <div 
        className="flex-1 overflow-y-auto p-8"
        style={{ backgroundColor: design.backgroundColor }}
      >
        <div 
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-8 min-h-[calc(100vh-120px)] focus:outline-none"
          style={{ fontFamily: design.fontFamily }}
          dangerouslySetInnerHTML={{ __html: htmlContent }}
          onInput={(e) => setHtmlContent(e.currentTarget.innerHTML)}
        />
      </div>
    </div>
  )
}