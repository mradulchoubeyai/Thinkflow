import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { CheckCircle, Circle, ArrowLeft, ArrowRight } from 'lucide-react'

export default function CourseView() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [currentLesson, setCurrentLesson] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [enrollment, setEnrollment] = useState(null)

  useEffect(() => {
    fetchCourseData()
    checkEnrollment()
  }, [courseId])

  async function fetchCourseData() {
    const [courseRes, lessonsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('id', courseId).single(),
      supabase.from('lessons').select('*').eq('course_id', courseId).order('order_index')
    ])
    if (!courseRes.error) setCourse(courseRes.data)
    if (!lessonsRes.error) {
      setLessons(lessonsRes.data)
      if (lessonsRes.data.length > 0) {
        setCurrentLesson(lessonsRes.data[0])
        setCurrentIndex(0)
      }
    }
    setLoading(false)
  }

  async function checkEnrollment() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase
        .from('enrollments')
        .select('*')
        .eq('course_id', courseId)
        .eq('student_id', user.id)
        .single()
      if (data) {
        setEnrolled(true)
        setEnrollment(data)
      }
    }
  }

  async function enrollInCourse() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please login to enroll')
      return
    }

    const { error } = await supabase
      .from('enrollments')
      .insert([{
        course_id: courseId,
        student_id: user.id,
        progress: 0
      }])

    if (!error) {
      setEnrolled(true)
      alert('Successfully enrolled!')
      checkEnrollment()
    } else {
      alert('Error enrolling: ' + error.message)
    }
  }

  async function markLessonComplete(lessonId) {
    if (!enrolled) return

    const completedLessons = enrollment?.completed_lessons || []
    if (completedLessons.includes(lessonId)) return

    const newCompleted = [...completedLessons, lessonId]
    const progress = Math.round((newCompleted.length / lessons.length) * 100)

    const { error } = await supabase
      .from('enrollments')
      .update({ 
        progress, 
        completed_lessons: newCompleted,
        completed_at: progress === 100 ? new Date().toISOString() : null
      })
      .eq('id', enrollment.id)

    if (!error) {
      setEnrollment({ ...enrollment, progress, completed_lessons: newCompleted })
    }
  }

  const goToLesson = (index) => {
    setCurrentIndex(index)
    setCurrentLesson(lessons[index])
  }

  const nextLesson = () => {
    if (currentIndex < lessons.length - 1) {
      goToLesson(currentIndex + 1)
    }
  }

  const prevLesson = () => {
    if (currentIndex > 0) {
      goToLesson(currentIndex - 1)
    }
  }

  if (loading) return <div className="p-8 text-center text-gray-600">Loading course...</div>
  if (!course) return <div className="p-8 text-center text-gray-600">Course not found</div>

  return (
    <div className="max-w-6xl mx-auto">
      {/* Course Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <Link to="/courses" className="text-gray-600 hover:text-gray-800 text-sm mb-2 inline-block">
          ← Back to Courses
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">{course.title}</h1>
        <p className="text-gray-600 mt-2">{course.description}</p>
        {!enrolled && (
          <Button 
            onClick={enrollInCourse}
            className="mt-4 bg-gray-800 text-white hover:bg-gray-700"
          >
            Enroll Now {course.price > 0 && `- ₹${course.price}`}
          </Button>
        )}
        {enrolled && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-green-800 text-sm">
              ✓ You are enrolled! Progress: {enrollment?.progress || 0}%
            </p>
          </div>
        )}
      </div>

      {enrolled && lessons.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Lessons List */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-800 mb-3">Course Content</h3>
            <div className="space-y-2">
              {lessons.map((lesson, idx) => {
                const isCompleted = enrollment?.completed_lessons?.includes(lesson.id)
                return (
                  <button
                    key={lesson.id}
                    onClick={() => goToLesson(idx)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      currentIndex === idx
                        ? 'bg-gray-100 border border-gray-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isCompleted ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${isCompleted ? 'text-gray-500' : 'text-gray-700'}`}>
                        {idx + 1}. {lesson.title}
                      </span>
                    </div>
                    {lesson.duration > 0 && (
                      <p className="text-xs text-gray-400 mt-1 ml-6">{lesson.duration} min</p>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Main Content - Lesson Player */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">{currentLesson?.title}</h2>
            
            {currentLesson?.video_url && (
              <div className="aspect-video bg-gray-900 rounded-lg mb-4 overflow-hidden">
                {currentLesson.video_url.includes('youtube') ? (
                  <iframe
                    src={currentLesson.video_url.replace('watch?v=', 'embed/')}
                    className="w-full h-full"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={currentLesson.video_url}
                    controls
                    className="w-full h-full"
                  />
                )}
              </div>
            )}

            {currentLesson?.content && (
              <div className="prose prose-gray max-w-none mt-4">
                <p className="text-gray-600 whitespace-pre-wrap">{currentLesson.content}</p>
              </div>
            )}

            <div className="flex justify-between mt-6 pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={prevLesson}
                disabled={currentIndex === 0}
                className="border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              {!enrollment?.completed_lessons?.includes(currentLesson?.id) && (
                <Button
                  onClick={() => markLessonComplete(currentLesson?.id)}
                  className="bg-gray-800 text-white hover:bg-gray-700"
                >
                  Mark Complete
                </Button>
              )}
              <Button
                variant="outline"
                onClick={nextLesson}
                disabled={currentIndex === lessons.length - 1}
                className="border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {enrollment?.progress === 100 && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200 text-center">
                <p className="text-green-800 font-medium">🎉 Congratulations! You've completed this course!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {enrolled && lessons.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No lessons yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}