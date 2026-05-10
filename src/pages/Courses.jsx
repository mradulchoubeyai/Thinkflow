// src/pages/Courses.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  BookOpen, 
  Users as UsersIcon, 
  CheckCircle,
  Clock,
  DollarSign,
  Sparkles,
  ChevronRight,
  BarChart3
} from 'lucide-react'

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [published, setPublished] = useState(false)
  const [saving, setSaving] = useState(false)
  
  // Stats
  const [stats, setStats] = useState({ total: 0, published: 0, students: 0, revenue: 0 })

  useEffect(() => {
    fetchCourses()
  }, [])

  async function fetchCourses() {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
    
    if (!error && data) {
      setCourses(data)
      
      // Calculate stats
      const pubCount = data.filter(c => c.published).length
      let totalStudents = 0
      let totalRevenue = 0
      
      for (const course of data) {
        const { count } = await supabase
          .from('enrollments')
          .select('*', { count: 'exact', head: true })
          .eq('course_id', course.id)
        totalStudents += (count || 0)
        totalRevenue += (count || 0) * (course.price || 0)
      }
      
      setStats({
        total: data.length,
        published: pubCount,
        students: totalStudents,
        revenue: totalRevenue
      })
    }
    setLoading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    
    const courseData = {
      title,
      description,
      price: parseFloat(price) || 0,
      thumbnail_url: thumbnailUrl,
      published,
      user_id: user.id
    }

    let error
    if (editingId) {
      const { error: updateError } = await supabase
        .from('courses')
        .update(courseData)
        .eq('id', editingId)
      error = updateError
    } else {
      const { error: insertError } = await supabase
        .from('courses')
        .insert([courseData])
      error = insertError
    }

    if (!error) {
      resetForm()
      fetchCourses()
    } else {
      alert('Error: ' + error.message)
    }
    setSaving(false)
  }

  async function togglePublish(id, currentStatus) {
    const { error } = await supabase
      .from('courses')
      .update({ published: !currentStatus })
      .eq('id', id)
    if (!error) fetchCourses()
  }

  async function deleteCourse(id, title) {
    if (confirm(`Delete "${title}"? All lessons and enrollments will also be deleted.`)) {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', id)
      if (!error) fetchCourses()
    }
  }

  function resetForm() {
    setShowForm(false)
    setEditingId(null)
    setTitle('')
    setDescription('')
    setPrice('')
    setThumbnailUrl('')
    setPublished(false)
  }

  function editCourse(course) {
    setEditingId(course.id)
    setTitle(course.title)
    setDescription(course.description || '')
    setPrice(course.price?.toString() || '0')
    setThumbnailUrl(course.thumbnail_url || '')
    setPublished(course.published)
    setShowForm(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
      </div>
    )
  }

  return (
    <SubscriptionGuard feature="courses">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Courses</h1>
            <p className="text-purple-300 text-sm mt-1">Create and manage your online courses</p>
          </div>
          <Button 
            onClick={() => { resetForm(); setShowForm(!showForm) }}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? 'Cancel' : 'Create Course'}
          </Button>
        </div>

        {/* Stats Cards */}
        {courses.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="bg-purple-900/30 rounded-xl border border-purple-800/50 p-4">
              <BookOpen className="w-5 h-5 text-purple-400 mb-2" />
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-purple-300 text-xs">Total Courses</p>
            </div>
            <div className="bg-green-900/20 rounded-xl border border-green-800/50 p-4">
              <CheckCircle className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-white">{stats.published}</p>
              <p className="text-purple-300 text-xs">Published</p>
            </div>
            <div className="bg-blue-900/20 rounded-xl border border-blue-800/50 p-4">
              <UsersIcon className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-2xl font-bold text-white">{stats.students}</p>
              <p className="text-purple-300 text-xs">Total Students</p>
            </div>
            <div className="bg-amber-900/20 rounded-xl border border-amber-800/50 p-4">
              <DollarSign className="w-5 h-5 text-amber-400 mb-2" />
              <p className="text-2xl font-bold text-white">₹{stats.revenue}</p>
              <p className="text-purple-300 text-xs">Revenue</p>
            </div>
          </div>
        )}

        {/* Create/Edit Form */}
        {showForm && (
          <form onSubmit={handleSave} className="mb-6 p-6 bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50">
            <h2 className="font-semibold text-white text-lg mb-4 flex items-center gap-2">
              {editingId ? <Edit className="w-5 h-5 text-purple-400" /> : <Plus className="w-5 h-5 text-purple-400" />}
              {editingId ? 'Edit Course' : 'Create New Course'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm text-purple-300 mb-1">Course Title</label>
                <input
                  type="text"
                  placeholder="e.g., Complete Digital Marketing Masterclass"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm text-purple-300 mb-1">Description</label>
                <textarea
                  placeholder="What will students learn in this course?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-purple-300 mb-1">Thumbnail URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-purple-300 mb-1">Price (₹)</label>
                <input
                  type="number"
                  placeholder="0 = Free"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  min="0"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="w-4 h-4 rounded border-purple-600 bg-gray-800 accent-purple-600"
                  />
                  <span className="text-sm text-purple-300">Publish immediately</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button type="submit" disabled={saving} className="bg-purple-600 text-white hover:bg-purple-700">
                {saving ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm} className="border-gray-600 text-gray-300 hover:bg-gray-800">
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <ThemeCard key={course.id} className="overflow-hidden p-0 group hover:border-purple-600/50 transition">
                {/* Thumbnail */}
                <div className="relative">
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt={course.title} className="w-full h-44 object-cover" />
                  ) : (
                    <div className="w-full h-44 bg-gradient-to-br from-purple-900/50 to-violet-900/50 flex items-center justify-center">
                      <BookOpen className="w-12 h-12 text-purple-600" />
                    </div>
                  )}
                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      course.published 
                        ? 'bg-green-600/80 text-white' 
                        : 'bg-gray-800/80 text-gray-300'
                    }`}>
                      {course.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  {/* Price Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 rounded-full text-xs font-bold bg-black/60 text-white">
                      {course.price === 0 ? 'Free' : `₹${course.price}`}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-white text-lg mb-1 line-clamp-1">{course.title}</h3>
                  <p className="text-gray-400 text-sm line-clamp-2 mb-3">{course.description || 'No description'}</p>
                  
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(course.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {course.lesson_count || 0} lessons
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Link to={`/courses/${course.id}/view`} className="flex-1">
                      <Button size="sm" variant="outline" className="w-full border-purple-600 text-purple-300 hover:bg-purple-800 text-xs">
                        <Eye className="w-3 h-3 mr-1" /> View
                      </Button>
                    </Link>
                    <Link to={`/courses/${course.id}/lessons`} className="flex-1">
                      <Button size="sm" variant="outline" className="w-full border-purple-600 text-purple-300 hover:bg-purple-800 text-xs">
                        <BookOpen className="w-3 h-3 mr-1" /> Lessons
                      </Button>
                    </Link>
                    <Button size="sm" variant="outline" onClick={() => editCourse(course)} className="border-purple-600 text-purple-300 hover:bg-purple-800 text-xs">
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => togglePublish(course.id, course.published)} className={`text-xs ${course.published ? 'border-yellow-600 text-yellow-400' : 'border-green-600 text-green-400'} hover:bg-purple-800`}>
                      {course.published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => deleteCourse(course.id, course.title)} className="border-red-600/50 text-red-400 hover:bg-red-900/20 text-xs">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </ThemeCard>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-purple-900/20 rounded-xl border border-purple-800/50">
            <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-white text-lg font-medium mb-2">No courses yet</p>
            <p className="text-gray-400 text-sm mb-6">Create your first online course and start teaching</p>
            <Button onClick={() => setShowForm(true)} className="bg-purple-600 text-white hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" /> Create Your First Course
            </Button>
          </div>
        )}
      </div>
    </SubscriptionGuard>
  )
}