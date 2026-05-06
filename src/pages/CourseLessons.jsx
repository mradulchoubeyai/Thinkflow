import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'

export default function CourseLessons() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [duration, setDuration] = useState('')
  const [orderIndex, setOrderIndex] = useState(0)

  useEffect(() => {
    fetchData()
  }, [courseId])

  async function fetchData() {
    const [courseRes, lessonsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('id', courseId).single(),
      supabase.from('lessons').select('*').eq('course_id', courseId).order('order_index')
    ])
    if (!courseRes.error) setCourse(courseRes.data)
    if (!lessonsRes.error) setLessons(lessonsRes.data)
    setLoading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    
    const lessonData = {
      course_id: courseId,
      title,
      content,
      video_url: videoUrl,
      duration: parseInt(duration) || 0,
      order_index: orderIndex
    }

    let error
    if (editingId) {
      const { error: updateError } = await supabase
        .from('lessons')
        .update(lessonData)
        .eq('id', editingId)
      error = updateError
    } else {
      const { error: insertError } = await supabase
        .from('lessons')
        .insert([lessonData])
      error = insertError
    }

    if (!error) {
      alert(editingId ? 'Lesson updated!' : 'Lesson created!')
      resetForm()
      fetchData()
    } else {
      alert('Error: ' + error.message)
    }
  }

  async function deleteLesson(id) {
    if (confirm('Delete this lesson?')) {
      const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', id)
      if (!error) fetchData()
    }
  }

  function resetForm() {
    setShowForm(false)
    setEditingId(null)
    setTitle('')
    setContent('')
    setVideoUrl('')
    setDuration('')
    setOrderIndex(lessons.length)
  }

  function editLesson(lesson) {
    setEditingId(lesson.id)
    setTitle(lesson.title)
    setContent(lesson.content || '')
    setVideoUrl(lesson.video_url || '')
    setDuration(lesson.duration?.toString() || '')
    setOrderIndex(lesson.order_index)
    setShowForm(true)
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading lessons...</div>
  if (!course) return <div className="p-8 text-center text-purple-300">Course not found</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <button 
            onClick={() => navigate('/courses')} 
            className="text-purple-400 hover:text-purple-300 text-sm mb-2 block transition"
          >
            ← Back to Courses
          </button>
          <h1 className="text-2xl font-bold text-white">{course.title}</h1>
          <p className="text-purple-300 mt-1">Manage Lessons</p>
        </div>
        <Button 
          onClick={() => setShowForm(!showForm)} 
          className="bg-purple-600 text-white hover:bg-purple-700"
        >
          {showForm ? 'Cancel' : 'Add Lesson'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <h2 className="font-semibold text-white mb-4">
            {editingId ? 'Edit Lesson' : 'New Lesson'}
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Lesson Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <textarea
              placeholder="Lesson Content (text description)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="text"
              placeholder="Video URL (YouTube, Vimeo, etc.)"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex gap-3">
              <input
                type="number"
                placeholder="Duration (minutes)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="number"
                placeholder="Order"
                value={orderIndex}
                onChange={(e) => setOrderIndex(parseInt(e.target.value))}
                className="w-24 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="bg-purple-600 text-white hover:bg-purple-700">{editingId ? 'Update' : 'Create'}</Button>
              <Button type="button" variant="outline" onClick={resetForm} className="border-purple-600 text-purple-300 hover:bg-purple-800">Cancel</Button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {lessons.map((lesson, idx) => (
          <ThemeCard key={lesson.id}>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 text-sm">#{lesson.order_index + 1}</span>
                  <h3 className="font-semibold text-white">{lesson.title}</h3>
                  {lesson.duration > 0 && (
                    <span className="text-xs text-purple-300">{lesson.duration} min</span>
                  )}
                </div>
                {lesson.content && (
                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">{lesson.content}</p>
                )}
                {lesson.video_url && (
                  <p className="text-xs text-purple-400 mt-1 truncate">🎥 {lesson.video_url}</p>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <Button variant="outline" size="sm" onClick={() => editLesson(lesson)} className="border-purple-600 text-purple-300 hover:bg-purple-800">Edit</Button>
                <Button variant="outline" size="sm" onClick={() => deleteLesson(lesson.id)} className="border-red-600 text-red-400 hover:bg-red-900/30">Delete</Button>
              </div>
            </div>
          </ThemeCard>
        ))}
      </div>

      {lessons.length === 0 && !showForm && (
        <div className="text-center py-12 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
          <p className="text-purple-300">No lessons yet. Add your first lesson!</p>
        </div>
      )}
    </div>
  )
}