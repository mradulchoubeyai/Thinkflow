// src/pages/CourseView.jsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  CheckCircle, 
  Circle, 
  ArrowLeft, 
  ArrowRight, 
  Play,
  Clock,
  BookOpen,
  Trophy,
  ChevronRight,
  Lock,
  FileText,
  Video
} from 'lucide-react'
import ThemeCard from '../components/ui/ThemeCard'

export default function CourseView() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [currentLesson, setCurrentLesson] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [enrollment, setEnrollment] = useState(null)
  const [completing, setCompleting] = useState(false)
  const [showCongrats, setShowCongrats] = useState(false)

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
        if (data.progress === 100) setShowCongrats(true)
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
        progress: 0,
        completed_lessons: []
      }])

    if (!error) {
      setEnrolled(true)
      checkEnrollment()
    } else {
      alert('Error enrolling: ' + error.message)
    }
  }

  async function markLessonComplete(lessonId) {
    if (!enrolled || completing) return

    const completedLessons = enrollment?.completed_lessons || []
    if (completedLessons.includes(lessonId)) return

    setCompleting(true)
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
      
      if (progress === 100) {
        setShowCongrats(true)
      }
      
      // Auto-advance to next lesson
      if (currentIndex < lessons.length - 1) {
        setTimeout(() => goToLesson(currentIndex + 1), 600)
      }
    }
    setCompleting(false)
  }

  const goToLesson = (index) => {
    setCurrentIndex(index)
    setCurrentLesson(lessons[index])
    // Scroll to top of content
    document.querySelector('.lesson-content')?.scrollIntoView({ behavior: 'smooth' })
  }

  const nextLesson = () => {
    if (currentIndex < lessons.length - 1) goToLesson(currentIndex + 1)
  }

  const prevLesson = () => {
    if (currentIndex > 0) goToLesson(currentIndex - 1)
  }

  const getTotalDuration = () => {
    return lessons.reduce((acc, l) => acc + (l.duration || 0), 0)
  }

  const isLessonCompleted = (lessonId) => enrollment?.completed_lessons?.includes(lessonId)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
      </div>
    )
  }
  
  if (!course) {
    return (
      <div className="max-w-6xl mx-auto text-center py-20">
        <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <p className="text-white text-lg">Course not found</p>
        <Link to="/courses" className="text-purple-400 hover:underline mt-2 inline-block">← Browse Courses</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Course Header */}
      <div className="mb-6 relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-900/50 to-violet-900/50 border border-purple-800/50">
        <div className="p-6 md:p-8">
          <Link to="/courses" className="text-purple-400 hover:text-purple-300 text-sm mb-3 inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back to Courses
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">{course.title}</h1>
              <p className="text-purple-300 mt-2 max-w-2xl">{course.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                  <BookOpen className="w-4 h-4 text-purple-400" />
                  {lessons.length} lessons
                </span>
                <span className="flex items-center gap-1.5 text-sm text-gray-400">
                  <Clock className="w-4 h-4 text-purple-400" />
                  {getTotalDuration()} min total
                </span>
                {enrolled && (
                  <span className="flex items-center gap-1.5 text-sm text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    {enrollment?.progress || 0}% complete
                  </span>
                )}
              </div>
            </div>

            {!enrolled && (
              <Button onClick={enrollInCourse} className="bg-purple-600 text-white hover:bg-purple-700 px-8 py-3 text-lg whitespace-nowrap">
                {course.price > 0 ? `Enroll for ₹${course.price}` : 'Enroll Free'}
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar (only if enrolled) */}
        {enrolled && (
          <div className="px-6 md:px-8 pb-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progress</span>
              <span>{enrollment?.progress || 0}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-700"
                style={{ width: `${enrollment?.progress || 0}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Completion Congratulation */}
      {showCongrats && (
        <div className="mb-6 p-6 bg-gradient-to-r from-yellow-900/30 to-amber-900/30 rounded-xl border border-yellow-700/50 text-center">
          <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white mb-1">🎉 Congratulations!</h2>
          <p className="text-yellow-200">You've completed this course! Great job!</p>
          <Link to="/courses" className="inline-block mt-3 text-purple-400 hover:underline">Browse More Courses →</Link>
        </div>
      )}

      {/* Course Content */}
      {enrolled && lessons.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Lessons List */}
          <div className="lg:col-span-1">
            <ThemeCard className="p-4 sticky top-20">
              <h3 className="font-semibold text-white mb-1">Course Content</h3>
              <p className="text-xs text-gray-500 mb-4">{lessons.length} lessons • {getTotalDuration()} min</p>
              
              <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
                {lessons.map((lesson, idx) => {
                  const completed = isLessonCompleted(lesson.id)
                  const isCurrent = currentIndex === idx
                  
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => goToLesson(idx)}
                      className={`w-full text-left p-3 rounded-lg transition-all group ${
                        isCurrent
                          ? 'bg-purple-600/30 border border-purple-500/50'
                          : 'hover:bg-purple-800/20 border border-transparent'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 flex-shrink-0 ${
                          completed ? 'text-green-400' : isCurrent ? 'text-purple-400' : 'text-gray-500'
                        }`}>
                          {completed ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : isCurrent ? (
                            <Play className="w-4 h-4" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-current flex items-center justify-center">
                              <span className="text-[10px] font-bold">{idx + 1}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm truncate ${
                            completed ? 'text-gray-400 line-through' : 
                            isCurrent ? 'text-white font-medium' : 'text-gray-300'
                          }`}>
                            {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {lesson.duration > 0 && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {lesson.duration} min
                              </span>
                            )}
                            {lesson.video_url && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Video className="w-3 h-3" />
                              </span>
                            )}
                            {lesson.content && !lesson.video_url && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ThemeCard>
          </div>

          {/* Main Content - Lesson Player */}
          <div className="lg:col-span-2 lesson-content">
            <ThemeCard className="p-6">
              {/* Lesson Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-purple-400 mb-1">Lesson {currentIndex + 1} of {lessons.length}</p>
                  <h2 className="text-xl font-semibold text-white">{currentLesson?.title}</h2>
                </div>
                {isLessonCompleted(currentLesson?.id) && (
                  <span className="flex items-center gap-1 text-green-400 text-sm">
                    <CheckCircle className="w-4 h-4" /> Completed
                  </span>
                )}
              </div>
              
              {/* Video Player */}
              {currentLesson?.video_url && (
                <div className="aspect-video bg-gray-900 rounded-lg mb-6 overflow-hidden border border-gray-700">
                  {currentLesson.video_url.includes('youtube') || currentLesson.video_url.includes('youtu.be') ? (
                    <iframe
                      src={currentLesson.video_url
                        .replace('watch?v=', 'embed/')
                        .replace('youtu.be/', 'youtube.com/embed/')}
                      className="w-full h-full"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : (
                    <video
                      src={currentLesson.video_url}
                      controls
                      className="w-full h-full"
                      controlsList="nodownload"
                    />
                  )}
                </div>
              )}

              {/* Lesson Content */}
              {currentLesson?.content && (
                <div className="prose prose-invert max-w-none">
                  <div className="text-gray-300 whitespace-pre-wrap leading-relaxed text-sm">
                    {currentLesson.content}
                  </div>
                </div>
              )}

              {!currentLesson?.video_url && !currentLesson?.content && (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No content for this lesson yet</p>
                </div>
              )}

              {/* Navigation & Complete Button */}
              <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-700">
                <Button
                  variant="outline"
                  onClick={prevLesson}
                  disabled={currentIndex === 0}
                  className="border-gray-600 text-gray-300 hover:bg-gray-800 disabled:opacity-30"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  {!isLessonCompleted(currentLesson?.id) ? (
                    <Button
                      onClick={() => markLessonComplete(currentLesson?.id)}
                      disabled={completing}
                      className="bg-green-600 text-white hover:bg-green-700"
                    >
                      {completing ? (
                        <span className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Completing...
                        </span>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark Complete
                        </>
                      )}
                    </Button>
                  ) : (
                    <span className="text-green-400 text-sm flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Completed ✓
                    </span>
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={nextLesson}
                  disabled={currentIndex === lessons.length - 1}
                  className="border-purple-600 text-purple-300 hover:bg-purple-800 disabled:opacity-30"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              {/* Lesson Counter Dots */}
              <div className="flex justify-center gap-1.5 mt-6">
                {lessons.map((lesson, idx) => (
                  <button
                    key={lesson.id}
                    onClick={() => goToLesson(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === currentIndex
                        ? 'bg-purple-400 w-6'
                        : isLessonCompleted(lesson.id)
                        ? 'bg-green-500'
                        : 'bg-gray-600 hover:bg-gray-500'
                    }`}
                    title={lesson.title}
                  />
                ))}
              </div>
            </ThemeCard>
          </div>
        </div>
      )}

      {/* Not enrolled & no lessons states */}
      {enrolled && lessons.length === 0 && (
        <div className="text-center py-12 bg-purple-900/20 rounded-xl border border-purple-800/50">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-purple-300 text-lg">No lessons yet</p>
          <p className="text-gray-500 text-sm">The instructor hasn't added any lessons yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}