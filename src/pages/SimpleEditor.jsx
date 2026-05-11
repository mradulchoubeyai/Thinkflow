// src/pages/SimpleEditor.jsx
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  Save, Eye, Palette, Type, Image, Bold, Italic, Underline, 
  AlignLeft, AlignCenter, AlignRight, Link as LinkIcon, 
  Undo, Redo, Trash2, Strikethrough, List, ListOrdered,
  Quote, Heading1, Heading2, Heading3, Minus,
  ArrowLeft, Sparkles, Upload, RefreshCw, Monitor,
  Smartphone, Tablet, Check, AlertCircle, Code,
  Share2, ExternalLink, Copy
} from 'lucide-react'

export default function SimpleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editorReady, setEditorReady] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [viewMode, setViewMode] = useState('desktop')
  const [uploading, setUploading] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)
  const [copied, setCopied] = useState(false)

  const [design, setDesign] = useState({
    primaryColor: '#7c3aed',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter',
    fontSize: '16px'
  })

  const editorRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => { fetchFunnel() }, [id])

  async function fetchFunnel() {
    try {
      const { data, error } = await supabase.from('funnels').select('*').eq('id', id).single()
      if (error) throw error
      
      if (data) {
        setFunnel(data)
        
        // Multiple sources for HTML content
        const htmlSources = [
          data.content?.design_html,
          data.content?.html,
          typeof data.content === 'string' ? data.content : null,
        ]
        
        let htmlContent = htmlSources.find(h => h && h.trim().length > 100)
        
        // If no valid HTML found, create default
        if (!htmlContent) {
          htmlContent = `
            <div style="text-align: center; padding: 80px 20px; font-family: ${design.fontFamily};">
              <h1 style="font-size: 48px; font-weight: 700; margin-bottom: 16px; color: #1a1a2e;">${data.title || 'Welcome'}</h1>
              <p style="font-size: 20px; color: #6b7280; margin-bottom: 32px; line-height: 1.6;">Click anywhere to start editing. Highlight text to format it.</p>
              <button style="background: ${design.primaryColor}; color: white; padding: 14px 32px; border-radius: 12px; border: none; font-size: 16px; font-weight: 600; cursor: pointer;">Get Started</button>
            </div>
          `
        }

        setEditorHtml(htmlContent)
        if (data.content?.design) setDesign(prev => ({ ...prev, ...data.content.design }))
      }
    } catch (err) { console.error('Fetch error:', err) }
    setLoading(false)
  }

  // Set editor content after render
  useEffect(() => {
    if (!loading && editorRef.current && !editorReady) {
      const html = funnel?.content?.design_html || funnel?.content?.html || ''
      if (html && html.trim().length > 50) {
        editorRef.current.innerHTML = html
        setEditorReady(true)
      }
    }
  }, [loading, funnel])

  function execCommand(command, value = null) {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
  }

  function handleImageUpload() { fileInputRef.current?.click() }

  async function handleFileSelected(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return }
    setUploading(true)
    try {
      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
      const { error } = await supabase.storage.from('funnel-images').upload(fileName, file)
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('funnel-images').getPublicUrl(fileName)
      execCommand('insertImage', false, publicUrl)
      showMessage('✅ Image uploaded!')
    } catch (err) { showMessage('❌ Upload failed') }
    setUploading(false)
    e.target.value = ''
  }

  function handleAddLink() {
    const selection = window.getSelection()
    const url = prompt('Enter URL:', 'https://')
    if (url) {
      if (selection?.toString()) execCommand('createLink', false, url)
      else execCommand('insertHTML', false, `<a href="${url}" target="_blank">${url}</a>`)
      editorRef.current?.focus()
    }
  }

  function handleAddDivider() {
    execCommand('insertHTML', false, '<hr style="border: none; border-top: 2px solid #e5e7eb; margin: 40px 0;" />')
    editorRef.current?.focus()
  }

  function showMessage(msg) { setSaveMessage(msg); setTimeout(() => setSaveMessage(''), 4000) }

  async function handleSave() {
    setSaving(true)
    const currentHtml = editorRef.current?.innerHTML || ''

    // Check if editor has content
    if (!currentHtml || currentHtml.length < 20) {
      showMessage('⚠️ Editor is empty. Add some content first.')
      setSaving(false)
      return
    }

    const { data: currentFunnel } = await supabase.from('funnels').select('content').eq('id', id).single()
    const existingContent = currentFunnel?.content || {}

    const updatedContent = {
      ...existingContent,
      design_html: currentHtml,
      design: { primaryColor: design.primaryColor, backgroundColor: design.backgroundColor, fontFamily: design.fontFamily, fontSize: design.fontSize }
    }

    const { error } = await supabase.from('funnels').update({ content: updatedContent }).eq('id', id)
    
    if (error) showMessage('❌ Error: ' + error.message)
    else { setLastSaved(new Date()); showMessage('✅ Changes saved!') }
    setSaving(false)
  }

  function shareFunnel() {
    const url = `${window.location.origin}/funnel/${funnel?.slug}`
    if (navigator.share) navigator.share({ title: funnel?.title, url })
    else { navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); showMessage('📋 Link copied!') }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); execCommand('bold') }
      if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); execCommand('italic') }
      if ((e.ctrlKey || e.metaKey) && e.key === 'u') { e.preventDefault(); execCommand('underline') }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [id])

  const funnelUrl = `${window.location.origin}/funnel/${funnel?.slug}`
  const viewModeClass = viewMode === 'mobile' ? 'max-w-[375px]' : viewMode === 'tablet' ? 'max-w-[768px]' : 'max-w-6xl'

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-100"><RefreshCw className="w-10 h-10 text-purple-500 animate-spin mx-auto mb-3" /><p className="text-gray-600">Loading editor...</p></div>
  if (!funnel) return <div className="min-h-screen flex items-center justify-center bg-gray-100"><div className="text-center"><p className="text-gray-500 text-lg mb-4">Funnel not found</p><Button onClick={() => navigate('/funnels')} className="bg-purple-600 text-white">Back</Button></div></div>

  return (
    <div className="flex flex-col h-screen bg-gray-100 overflow-hidden">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 shadow-sm px-3 py-2 flex items-center gap-1.5 flex-shrink-0 overflow-x-auto">
        <Link to="/funnels" className="p-1.5 hover:bg-gray-100 rounded text-gray-500 mr-1"><ArrowLeft className="w-4 h-4" /></Link>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Undo/Redo */}
        <button onClick={() => execCommand('undo')} className="p-1.5 hover:bg-gray-100 rounded"><Undo className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('redo')} className="p-1.5 hover:bg-gray-100 rounded"><Redo className="w-4 h-4 text-gray-600" /></button>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Formatting */}
        <button onClick={() => execCommand('bold')} className="p-1.5 hover:bg-gray-100 rounded"><Bold className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('italic')} className="p-1.5 hover:bg-gray-100 rounded"><Italic className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('underline')} className="p-1.5 hover:bg-gray-100 rounded"><Underline className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('strikeThrough')} className="p-1.5 hover:bg-gray-100 rounded"><Strikethrough className="w-4 h-4 text-gray-600" /></button>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Headings */}
        <button onClick={() => execCommand('formatBlock', '<h1>')} className="px-2 py-1 hover:bg-gray-100 rounded text-sm font-bold"><Heading1 className="w-4 h-4" /></button>
        <button onClick={() => execCommand('formatBlock', '<h2>')} className="px-2 py-1 hover:bg-gray-100 rounded text-sm font-semibold"><Heading2 className="w-4 h-4" /></button>
        <button onClick={() => execCommand('formatBlock', '<h3>')} className="px-2 py-1 hover:bg-gray-100 rounded text-sm"><Heading3 className="w-4 h-4" /></button>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Alignment */}
        <button onClick={() => execCommand('justifyLeft')} className="p-1.5 hover:bg-gray-100 rounded"><AlignLeft className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('justifyCenter')} className="p-1.5 hover:bg-gray-100 rounded"><AlignCenter className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('justifyRight')} className="p-1.5 hover:bg-gray-100 rounded"><AlignRight className="w-4 h-4 text-gray-600" /></button>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Lists */}
        <button onClick={() => execCommand('insertUnorderedList')} className="p-1.5 hover:bg-gray-100 rounded"><List className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('insertOrderedList')} className="p-1.5 hover:bg-gray-100 rounded"><ListOrdered className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('formatBlock', '<blockquote>')} className="p-1.5 hover:bg-gray-100 rounded"><Quote className="w-4 h-4 text-gray-600" /></button>
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Insert */}
        <button onClick={handleImageUpload} className="p-1.5 hover:bg-gray-100 rounded"><Image className="w-4 h-4 text-gray-600" /></button>
        <button onClick={handleAddLink} className="p-1.5 hover:bg-gray-100 rounded"><LinkIcon className="w-4 h-4 text-gray-600" /></button>
        <button onClick={handleAddDivider} className="p-1.5 hover:bg-gray-100 rounded"><Minus className="w-4 h-4 text-gray-600" /></button>
        <button onClick={() => execCommand('removeFormat')} className="p-1.5 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelected} className="hidden" />
        <div className="w-px h-6 bg-gray-200" />
        
        {/* Design */}
        <input type="color" value={design.primaryColor} onChange={(e) => setDesign({...design, primaryColor: e.target.value})} className="w-7 h-7 rounded border cursor-pointer" title="Primary Color" />
        <input type="color" value={design.backgroundColor} onChange={(e) => setDesign({...design, backgroundColor: e.target.value})} className="w-7 h-7 rounded border cursor-pointer" title="Background" />
        <select value={design.fontFamily} onChange={(e) => setDesign({...design, fontFamily: e.target.value})} className="border border-gray-300 rounded px-2 py-1 text-xs"><option>Inter</option><option>Roboto</option><option>Poppins</option><option>Montserrat</option><option>Georgia</option></select>
        
        <div className="flex-1" />
        
        {/* View Modes */}
        <div className="flex items-center gap-0.5 bg-gray-100 rounded-lg p-0.5">
          <button onClick={() => setViewMode('mobile')} className={`p-1.5 rounded ${viewMode === 'mobile' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}><Smartphone className="w-3.5 h-3.5" /></button>
          <button onClick={() => setViewMode('tablet')} className={`p-1.5 rounded ${viewMode === 'tablet' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}><Tablet className="w-3.5 h-3.5" /></button>
          <button onClick={() => setViewMode('desktop')} className={`p-1.5 rounded ${viewMode === 'desktop' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}><Monitor className="w-3.5 h-3.5" /></button>
        </div>
        
        {/* Actions */}
        <Button variant="outline" size="sm" onClick={shareFunnel} className="border-gray-300 text-gray-600"><Share2 className="w-3.5 h-3.5 mr-1" /> Share</Button>
        <Button variant="outline" size="sm" onClick={() => window.open(funnelUrl, '_blank')} className="border-gray-300 text-gray-600"><Eye className="w-3.5 h-3.5 mr-1" /> Preview</Button>
        <Link to={`/funnels/${id}/visual-edit`}><Button variant="outline" size="sm" className="border-purple-400 text-purple-500"><Code className="w-3.5 h-3.5 mr-1" /> Blocks</Button></Link>
        <Button onClick={handleSave} disabled={saving} size="sm" className="bg-purple-600 hover:bg-purple-700 text-white"><Save className="w-3.5 h-3.5 mr-1" />{saving ? 'Saving...' : 'Save'}</Button>
      </div>

      {/* Save Message */}
      {saveMessage && (
        <div className={`px-4 py-2 text-center text-sm flex items-center justify-center gap-2 flex-shrink-0 ${saveMessage.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {saveMessage.startsWith('✅') ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {saveMessage}
          {lastSaved && saveMessage.startsWith('✅') && <span className="text-gray-400 text-xs ml-2">at {lastSaved.toLocaleTimeString()}</span>}
        </div>
      )}

      {/* Canvas */}
      <div className="flex-1 overflow-auto flex justify-center p-4 md:p-8" style={{ backgroundColor: '#e5e7eb' }}>
        <div className={`w-full ${viewModeClass} bg-white shadow-2xl rounded-lg overflow-hidden min-h-full transition-all duration-300`}>
          <div className="bg-purple-50 border-b border-purple-200 px-4 py-2 text-xs text-purple-700 flex items-center gap-2 flex-shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            Click anywhere to edit • Select text to format • <kbd className="bg-purple-200 px-1.5 rounded text-purple-800 text-xs">Ctrl+S</kbd> to save
            <span className="ml-auto text-purple-400">📱 {viewMode}</span>
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="focus:outline-none min-h-[70vh] p-8 md:p-12 prose prose-lg max-w-none"
            style={{ fontFamily: design.fontFamily, fontSize: design.fontSize, backgroundColor: '#ffffff', lineHeight: '1.8' }}
          />
        </div>
      </div>

      {/* Mobile Save */}
      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <Button onClick={handleSave} disabled={saving} size="lg" className="bg-purple-600 hover:bg-purple-700 text-white shadow-xl rounded-full px-6">
          <Save className="w-5 h-5 mr-2" />{saving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </div>
  )
}