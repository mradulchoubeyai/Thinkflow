import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import { tw } from '../theme'
import ThemeCard from '../components/ui/ThemeCard'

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

  useEffect(() => {
    fetchCourses()
  }, [])

  async function fetchCourses() {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setCourses(data)
    setLoading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    
    const courseData = {
      title,
      description,
      price: parseFloat(price) || 0,
      thumbnail_url: thumbnailUrl,
      published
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
      alert(editingId ? 'Course updated!' : 'Course created!')
      resetForm()
      fetchCourses()
    } else {
      alert('Error: ' + error.message)
    }
  }

  async function togglePublish(id, currentStatus) {
    const { error } = await supabase
      .from('courses')
      .update({ published: !currentStatus })
      .eq('id', id)
    if (!error) fetchCourses()
  }

  async function deleteCourse(id) {
    if (confirm('Delete this course? All lessons will also be deleted.')) {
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
    setPrice(course.price.toString())
    setThumbnailUrl(course.thumbnail_url || '')
    setPublished(course.published)
    setShowForm(true)
  }

  if (loading) return <div className="p-8 text-center text-gray-600">Loading courses...</div>

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Courses</h1>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gray-800 text-white hover:bg-gray-700"
        >
          {showForm ? 'Cancel' : 'Create Course'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">
            {editingId ? 'Edit Course' : 'New Course'}
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Course Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
              required
            />
            <textarea
              placeholder="Course Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <input
              type="text"
              placeholder="Thumbnail URL (optional)"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <input
              type="number"
              placeholder="Price (0 for free)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Publish immediately</span>
            </label>
            <div className="flex gap-3 pt-2">
              <Button 
                type="submit" 
                className="bg-gray-800 text-white hover:bg-gray-700"
              >
                {editingId ? 'Update' : 'Create'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={resetForm}
                className="border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition">
            {course.thumbnail_url ? (
              <img src={course.thumbnail_url} alt={course.title} className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-48 bg-gradient-to-r from-gray-200 to-gray-300 flex items-center justify-center">
                <span className="text-gray-500 text-4xl">📚</span>
              </div>
            )}
            <div className="p-4">
              <h3 className="font-semibold text-lg text-gray-800">{course.title}</h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{course.description}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold text-gray-800">
                  {course.price === 0 ? 'Free' : `₹${course.price}`}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${
                  course.published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  {course.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {/* View Course Button - For Students */}
                <Link to={`/courses/${course.id}/view`}>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-gray-300 text-gray-700 hover:bg-gray-100"
                  >
                    View Course
                  </Button>
                </Link>
                <Link to={`/courses/${course.id}/lessons`}>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-gray-300 text-gray-700 hover:bg-gray-100"
                  >
                    Manage Lessons
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => editCourse(course)}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  Edit
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => togglePublish(course.id, course.published)}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  {course.published ? 'Unpublish' : 'Publish'}
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => deleteCourse(course.id)}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && !showForm && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No courses yet. Create your first course!</p>
        </div>
      )}
    </div>
  )
}