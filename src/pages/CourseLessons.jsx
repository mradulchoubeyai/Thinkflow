// src/pages/CourseLessons.jsx
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  Plus, Edit, Trash2, Video, FileText, Clock, Eye, Sparkles,
  MoveUp, MoveDown, BookOpen, Upload, RefreshCw, X
} from 'lucide-react'

export default function CourseLessons() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  
  // Form state
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [duration, setDuration] = useState('')
  const [orderIndex, setOrderIndex] = useState(0)

  // Video upload
  const [uploading, setUploading] = useState(false)
  const [videoFile, setVideoFile] = useState(null)
  const fileInputRef = useRef(null)

  // AI generation
  const [generatingAI, setGeneratingAI] = useState(false)
  const [aiTopic, setAiTopic] = useState('')

  // Stats
  const [stats, setStats] = useState({ total: 0, withVideo: 0, totalDuration: 0 })

  useEffect(() => {
    fetchData()
  }, [courseId])

  async function fetchData() {
    const [courseRes, lessonsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('id', courseId).single(),
      supabase.from('lessons').select('*').eq('course_id', courseId).order('order_index')
    ])
    
    if (!courseRes.error) setCourse(courseRes.data)
    if (!lessonsRes.error) {
      setLessons(lessonsRes.data)
      setStats({
        total: lessonsRes.data.length,
        withVideo: lessonsRes.data.filter(l => l.video_url).length,
        totalDuration: lessonsRes.data.reduce((acc, l) => acc + (l.duration || 0), 0)
      })
    }
    setLoading(false)
  }

  // Video upload handler
  async function handleVideoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 500 * 1024 * 1024) {
      alert('Video must be under 500MB')
      return
    }
    if (!file.type.startsWith('video/')) {
      alert('Please select a video file')
      return
    }

    setVideoFile(file)
    setUploading(true)

    try {
      const fileName = `course-${courseId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
      
      const { data, error } = await supabase.storage
        .from('course-videos')
        .upload(fileName, file, { cacheControl: '3600', upsert: false })

      if (error) throw error

      const { data: urlData } = supabase.storage
        .from('course-videos')
        .getPublicUrl(fileName)

      setVideoUrl(urlData.publicUrl)
      alert('✅ Video uploaded successfully!')
    } catch (err) {
      console.error('Upload error:', err)
      alert('Upload failed: ' + err.message)
    }
    setUploading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    
    const lessonData = {
      course_id: courseId,
      title,
      content,
      video_url: videoUrl,
      duration: parseInt(duration) || 0,
      order_index: editingId ? orderIndex : lessons.length
    }

    let error
    if (editingId) {
      const { error: updateError } = await supabase.from('lessons').update(lessonData).eq('id', editingId)
      error = updateError
    } else {
      const { error: insertError } = await supabase.from('lessons').insert([lessonData])
      error = insertError
    }

    if (!error) { resetForm(); fetchData() }
    else { alert('Error: ' + error.message) }
    setSaving(false)
  }

  async function deleteLesson(id, title) {
    if (confirm(`Delete "${title}"?`)) {
      const { error } = await supabase.from('lessons').delete().eq('id', id)
      if (!error) fetchData()
    }
  }

  async function moveLesson(id, direction) {
    const currentIdx = lessons.findIndex(l => l.id === id)
    const swapIdx = direction === 'up' ? currentIdx - 1 : currentIdx + 1
    if (swapIdx < 0 || swapIdx >= lessons.length) return

    const updated = [...lessons]
    const temp = updated[currentIdx]
    updated[currentIdx] = updated[swapIdx]
    updated[swapIdx] = temp

    await Promise.all([
      supabase.from('lessons').update({ order_index: currentIdx }).eq('id', updated[swapIdx].id),
      supabase.from('lessons').update({ order_index: swapIdx }).eq('id', updated[currentIdx].id),
    ])
    fetchData()
  }

  async function handleAIGenerate() {
    if (!aiTopic.trim()) { alert('Enter a topic'); return }
    setGeneratingAI(true)
    try {
      const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: `Create a detailed lesson about "${aiTopic}" for an online course. Include:\n1. A clear lesson title\n2. 3-5 key learning points\n3. A brief summary\nKeep under 500 words.` }],
          temperature: 0.7, max_tokens: 1000,
        }),
      })
      const data = await response.json()
      const generated = data.choices[0]?.message?.content || ''
      const lines = generated.split('\n')
      const aiTitle = lines[0].replace(/^#+\s*/, '').replace(/\*\*/g, '').trim()
      if (aiTitle && !title) setTitle(aiTitle)
      setContent(lines.slice(1).join('\n').trim() || generated)
    } catch (err) { alert('AI generation failed') }
    setGeneratingAI(false)
  }

  function resetForm() {
    setShowForm(false); setEditingId(null); setTitle(''); setContent('')
    setVideoUrl(''); setDuration(''); setOrderIndex(lessons.length)
    setAiTopic(''); setVideoFile(null); setUploading(false)
  }

  function editLesson(lesson) {
    setEditingId(lesson.id); setTitle(lesson.title)
    setContent(lesson.content || ''); setVideoUrl(lesson.video_url || '')
    setDuration(lesson.duration?.toString() || ''); setOrderIndex(lesson.order_index)
    setVideoFile(null); setShowForm(true)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div></div>

  if (!course) return <div className="text-center py-20"><BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-white">Course not found</p><button onClick={() => navigate('/courses')} className="text-purple-400 hover:underline mt-2">← Back</button></div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <button onClick={() => navigate('/courses')} className="text-purple-400 hover:text-purple-300 text-sm mb-2 transition flex items-center gap-1">← Back to Courses</button>
          <h1 className="text-2xl font-bold text-white">{course.title}</h1>
          <p className="text-purple-300 text-sm mt-1">Manage Lessons</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/courses/${courseId}/view`}><Button variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800"><Eye className="w-4 h-4 mr-2" /> View Course</Button></Link>
          <Button onClick={() => setShowForm(!showForm)} className="bg-purple-600 text-white hover:bg-purple-700"><Plus className="w-4 h-4 mr-2" />{showForm ? 'Cancel' : 'Add Lesson'}</Button>
        </div>
      </div>

      {lessons.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-purple-900/20 rounded-xl border border-purple-800/50 p-3 text-center"><p className="text-xl font-bold text-white">{stats.total}</p><p className="text-xs text-purple-300">Lessons</p></div>
          <div className="bg-purple-900/20 rounded-xl border border-purple-800/50 p-3 text-center"><p className="text-xl font-bold text-white">{stats.withVideo}</p><p className="text-xs text-purple-300">With Video</p></div>
          <div className="bg-purple-900/20 rounded-xl border border-purple-800/50 p-3 text-center"><p className="text-xl font-bold text-white">{stats.totalDuration}m</p><p className="text-xs text-purple-300">Total Duration</p></div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <h2 className="font-semibold text-white text-lg mb-4 flex items-center gap-2">{editingId ? <Edit className="w-5 h-5 text-purple-400" /> : <Plus className="w-5 h-5 text-purple-400" />}{editingId ? 'Edit Lesson' : 'New Lesson'}</h2>
          
          <div className="mb-4 p-3 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-lg border border-purple-700">
            <div className="flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-yellow-400" /><span className="text-xs text-purple-300 font-medium">AI Content Generator</span></div>
            <div className="flex gap-2">
              <input type="text" placeholder="e.g., Introduction to Digital Marketing" value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} className="flex-1 bg-gray-800 border border-purple-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              <Button type="button" onClick={handleAIGenerate} disabled={generatingAI} size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white whitespace-nowrap">{generatingAI ? 'Generating...' : 'Generate Content'}</Button>
            </div>
          </div>

          <div className="space-y-4">
            <div><label className="text-sm text-purple-300 mb-1 block">Lesson Title</label><input type="text" placeholder="e.g., Introduction to the Course" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required /></div>
            <div><label className="text-sm text-purple-300 mb-1 block">Content</label><textarea placeholder="Lesson content..." value={content} onChange={(e) => setContent(e.target.value)} rows={6} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" /></div>

            {/* Video Upload + URL */}
            <div>
              <label className="text-sm text-purple-300 mb-1 block">Video</label>
              {videoUrl ? (
                <div className="p-3 bg-green-900/20 rounded-lg border border-green-800/50 mb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 text-sm truncate max-w-[300px]">{videoFile?.name || 'Video ready'}</span>
                    </div>
                    <button type="button" onClick={() => { setVideoUrl(''); setVideoFile(null) }} className="text-red-400 hover:text-red-300 text-xs"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-purple-500 transition">
                    {uploading ? (
                      <div className="space-y-2">
                        <RefreshCw className="w-8 h-8 text-purple-400 mx-auto animate-spin" />
                        <p className="text-purple-300 text-sm">Uploading video...</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">Click to upload video</p>
                        <p className="text-gray-500 text-xs mt-1">MP4, WebM, MOV • Max 500MB</p>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                  </div>
                  <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-700"></div></div><div className="relative flex justify-center text-xs"><span className="bg-gray-900 px-2 text-gray-500">OR paste URL</span></div></div>
                  <input type="text" placeholder="YouTube / Vimeo URL" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
                </div>
              )}
            </div>

            <div>
              <label className="text-sm text-purple-300 mb-1 block">Duration (minutes)</label>
              <input type="number" placeholder="10" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" min="0" />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={saving} className="bg-purple-600 text-white hover:bg-purple-700">{saving ? 'Saving...' : editingId ? 'Update Lesson' : 'Create Lesson'}</Button>
              <Button type="button" variant="outline" onClick={resetForm} className="border-gray-600 text-gray-300 hover:bg-gray-800">Cancel</Button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {lessons.map((lesson, idx) => (
          <ThemeCard key={lesson.id} className="hover:border-purple-600/30 transition group">
            <div className="flex items-start gap-3">
              <div className="flex flex-col gap-0.5 pt-0.5">
                <button onClick={() => moveLesson(lesson.id, 'up')} disabled={idx === 0} className="text-gray-500 hover:text-white disabled:opacity-30 p-0.5"><MoveUp className="w-4 h-4" /></button>
                <button onClick={() => moveLesson(lesson.id, 'down')} disabled={idx === lessons.length - 1} className="text-gray-500 hover:text-white disabled:opacity-30 p-0.5"><MoveDown className="w-4 h-4" /></button>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-800/50 flex items-center justify-center text-purple-300 font-bold text-sm flex-shrink-0">{idx + 1}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-white">{lesson.title}</h3>
                  {lesson.video_url && <span className="text-xs text-purple-400 flex items-center gap-1"><Video className="w-3 h-3" /> Video</span>}
                  {lesson.content && <span className="text-xs text-blue-400 flex items-center gap-1"><FileText className="w-3 h-3" /> Text</span>}
                  {lesson.duration > 0 && <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {lesson.duration} min</span>}
                </div>
                {lesson.content && <p className="text-sm text-gray-400 mt-1 line-clamp-2">{lesson.content}</p>}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => editLesson(lesson)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"><Edit className="w-4 h-4" /></button>
                <button onClick={() => deleteLesson(lesson.id, lesson.title)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </ThemeCard>
        ))}
      </div>

      {lessons.length === 0 && !showForm && (
        <div className="text-center py-16 bg-purple-900/20 rounded-xl border border-purple-800/50">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-white text-lg font-medium mb-2">No Lessons Yet</p>
          <p className="text-gray-400 text-sm mb-6">Start building your course by adding your first lesson</p>
          <Button onClick={() => setShowForm(true)} className="bg-purple-600 text-white hover:bg-purple-700"><Plus className="w-4 h-4 mr-2" /> Add First Lesson</Button>
        </div>
      )}
    </div>
  )
}