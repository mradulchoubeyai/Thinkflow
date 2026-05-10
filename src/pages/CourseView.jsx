// src/pages/CourseView.jsx
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { 
  CheckCircle, Circle, ArrowLeft, ArrowRight, Play, Clock, BookOpen,
  Trophy, FileText, Video, Download, Award, Star
} from 'lucide-react'
import ThemeCard from '../components/ui/ThemeCard'

export default function CourseView() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [currentLesson, setCurrentLesson] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [enrollment, setEnrollment] = useState(null)
  const [completing, setCompleting] = useState(false)
  const [showCongrats, setShowCongrats] = useState(false)
  const [certificate, setCertificate] = useState(null)

  // Reviews state
  const [reviews, setReviews] = useState([])
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [averageRating, setAverageRating] = useState(0)
  const [userReview, setUserReview] = useState(null)

  useEffect(() => {
    fetchCourseData()
    checkEnrollment()
    fetchReviews()
  }, [courseId])

  async function fetchCourseData() {
    const [courseRes, lessonsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('id', courseId).single(),
      supabase.from('lessons').select('*').eq('course_id', courseId).order('order_index')
    ])
    if (!courseRes.error) setCourse(courseRes.data)
    if (!lessonsRes.error) {
      setLessons(lessonsRes.data)
      if (lessonsRes.data.length > 0) { setCurrentLesson(lessonsRes.data[0]); setCurrentIndex(0) }
    }
    setLoading(false)
  }

  async function checkEnrollment() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('enrollments').select('*').eq('course_id', courseId).eq('student_id', user.id).single()
      if (data) { setEnrolled(true); setEnrollment(data); if (data.progress === 100) { setShowCongrats(true); checkCertificate(user.id) } }
    }
  }

  async function checkCertificate(studentId) {
    const { data } = await supabase.from('certificates').select('*').eq('course_id', courseId).eq('student_id', studentId).single()
    if (data) setCertificate(data)
  }

  async function enrollInCourse() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { alert('Please login to enroll'); return }
    if (course.price > 0) { navigate(`/checkout/course/${courseId}`); return }
    const { error } = await supabase.from('enrollments').insert([{ course_id: courseId, student_id: user.id, progress: 0, completed_lessons: [] }])
    if (!error) { setEnrolled(true); checkEnrollment() } else { alert('Error enrolling: ' + error.message) }
  }

  async function markLessonComplete(lessonId) {
    if (!enrolled || completing) return
    const completedLessons = enrollment?.completed_lessons || []
    if (completedLessons.includes(lessonId)) return
    setCompleting(true)
    const newCompleted = [...completedLessons, lessonId]
    const progress = Math.round((newCompleted.length / lessons.length) * 100)
    const { error } = await supabase.from('enrollments').update({ progress, completed_lessons: newCompleted, completed_at: progress === 100 ? new Date().toISOString() : null }).eq('id', enrollment.id)
    if (!error) {
      setEnrollment({ ...enrollment, progress, completed_lessons: newCompleted })
      if (progress === 100) { setShowCongrats(true); generateCertificate() }
      if (currentIndex < lessons.length - 1) setTimeout(() => goToLesson(currentIndex + 1), 600)
    }
    setCompleting(false)
  }

  async function generateCertificate() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: existing } = await supabase.from('certificates').select('*').eq('course_id', courseId).eq('student_id', user.id).single()
    if (existing) { setCertificate(existing); return }
    const { data, error } = await supabase.from('certificates').insert([{ course_id: courseId, student_id: user.id, student_name: user.user_metadata?.full_name || user.email, course_title: course?.title || 'Course', completed_at: new Date().toISOString(), certificate_url: `/certificate/${courseId}/${user.id}` }]).select().single()
    if (!error) setCertificate(data)
  }

  // Reviews
  async function fetchReviews() {
    const { data } = await supabase.from('course_reviews').select('*').eq('course_id', courseId).order('created_at', { ascending: false })
    if (data) {
      setReviews(data)
      const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length
      setAverageRating(data.length > 0 ? avg.toFixed(1) : 0)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserReview(data.find(r => r.student_id === user.id) || null)
    }
  }

  async function submitReview(e) {
    e.preventDefault()
    if (!reviewText.trim()) { alert('Please write a review'); return }
    setSubmittingReview(true)
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('course_reviews').upsert({ student_id: user.id, course_id: courseId, rating: reviewRating, review: reviewText.trim(), updated_at: new Date().toISOString() })
    if (!error) { setShowReviewForm(false); setReviewText(''); setReviewRating(5); fetchReviews() } else { alert('Error: ' + error.message) }
    setSubmittingReview(false)
  }

  const goToLesson = (index) => { setCurrentIndex(index); setCurrentLesson(lessons[index]); document.querySelector('.lesson-content')?.scrollIntoView({ behavior: 'smooth' }) }
  const nextLesson = () => { if (currentIndex < lessons.length - 1) goToLesson(currentIndex + 1) }
  const prevLesson = () => { if (currentIndex > 0) goToLesson(currentIndex - 1) }
  const getTotalDuration = () => lessons.reduce((acc, l) => acc + (l.duration || 0), 0)
  const isLessonCompleted = (lessonId) => enrollment?.completed_lessons?.includes(lessonId)
  const getVideoEmbed = (url) => {
    if (!url) return null
    if (url.includes('youtube') || url.includes('youtu.be')) return url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
    if (url.includes('vimeo')) return url.replace('vimeo.com/', 'player.vimeo.com/video/')
    return null
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div></div>
  if (!course) return <div className="max-w-6xl mx-auto text-center py-20"><BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" /><p className="text-white text-lg">Course not found</p><Link to="/courses" className="text-purple-400 hover:underline mt-2 inline-block">← Browse Courses</Link></div>

  return (
    <div className="max-w-6xl mx-auto">
      {/* Course Header */}
      <div className="mb-6 relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-900/50 to-violet-900/50 border border-purple-800/50">
        <div className="p-6 md:p-8">
          <Link to={enrolled ? "/learn" : "/courses"} className="text-purple-400 hover:text-purple-300 text-sm mb-3 inline-flex items-center gap-1"><ArrowLeft className="w-3 h-3" /> {enrolled ? 'My Dashboard' : 'Back to Courses'}</Link>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">{course.title}</h1>
              <p className="text-purple-300 mt-2 max-w-2xl">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="flex items-center gap-1.5 text-sm text-gray-400"><BookOpen className="w-4 h-4 text-purple-400" />{lessons.length} lessons</span>
                <span className="flex items-center gap-1.5 text-sm text-gray-400"><Clock className="w-4 h-4 text-purple-400" />{getTotalDuration()} min</span>
                {averageRating > 0 && <span className="flex items-center gap-1 text-sm text-yellow-400"><Star className="w-4 h-4 fill-yellow-400" />{averageRating} ({reviews.length})</span>}
                {enrolled && <span className="flex items-center gap-1.5 text-sm text-green-400"><CheckCircle className="w-4 h-4" />{enrollment?.progress || 0}% complete</span>}
              </div>
            </div>
            {!enrolled && <Button onClick={enrollInCourse} className="bg-purple-600 text-white hover:bg-purple-700 px-8 py-3 text-lg whitespace-nowrap">{course.price > 0 ? `Enroll for ₹${course.price}` : 'Enroll Free'}</Button>}
          </div>
        </div>
        {enrolled && (
          <div className="px-6 md:px-8 pb-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1"><span>Progress</span><span>{enrollment?.progress || 0}%</span></div>
            <div className="w-full bg-gray-700 rounded-full h-2"><div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-700" style={{ width: `${enrollment?.progress || 0}%` }} /></div>
          </div>
        )}
      </div>

      {/* Certificate */}
      {certificate && (
        <div className="mb-6 p-6 bg-gradient-to-r from-amber-900/30 to-yellow-900/30 rounded-xl border border-amber-700/50 text-center">
          <Award className="w-12 h-12 text-amber-400 mx-auto mb-3" /><h2 className="text-xl font-bold text-white mb-1">🎓 Certificate Earned!</h2>
          <p className="text-amber-200 mb-4">You've earned a certificate for completing this course!</p>
          <a href={certificate.certificate_url} target="_blank" rel="noopener noreferrer"><Button className="bg-amber-600 hover:bg-amber-700 text-white"><Download className="w-4 h-4 mr-2" /> View Certificate</Button></a>
        </div>
      )}

      {showCongrats && !certificate && (
        <div className="mb-6 p-6 bg-gradient-to-r from-yellow-900/30 to-amber-900/30 rounded-xl border border-yellow-700/50 text-center">
          <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-3" /><h2 className="text-xl font-bold text-white mb-1">🎉 Congratulations!</h2><p className="text-yellow-200">You've completed this course!</p>
        </div>
      )}

      {/* Reviews Section */}
      {enrolled && (
        <div className="mb-6">
          <ThemeCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /> Reviews
                {reviews.length > 0 && <span className="text-sm text-gray-400">({averageRating}/5 • {reviews.length} reviews)</span>}
              </h3>
              {!userReview && <Button onClick={() => setShowReviewForm(!showReviewForm)} size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">{showReviewForm ? 'Cancel' : 'Write Review'}</Button>}
            </div>

            {showReviewForm && (
              <form onSubmit={submitReview} className="mb-4 p-4 bg-purple-900/20 rounded-lg border border-purple-800/50">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-purple-300">Rating:</span>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button key={star} type="button" onClick={() => setReviewRating(star)} className={`text-2xl transition ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'}`}>★</button>
                  ))}
                </div>
                <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your experience..." rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none text-sm" required />
                <Button type="submit" disabled={submittingReview} size="sm" className="mt-2 bg-purple-600 hover:bg-purple-700 text-white">{submittingReview ? 'Submitting...' : 'Submit Review'}</Button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No reviews yet. Be the first!</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {reviews.map((review) => (
                  <div key={review.id} className="p-3 bg-purple-900/10 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">{(review.student_name || 'S').charAt(0).toUpperCase()}</div>
                        <span className="text-white text-sm font-medium">{review.student_name || 'Student'}{review.student_id === userReview?.student_id && <span className="text-purple-400 text-xs ml-1">(You)</span>}</span>
                      </div>
                      <div className="flex text-yellow-400 text-sm">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                    </div>
                    <p className="text-gray-300 text-sm">{review.review}</p>
                    <p className="text-gray-500 text-xs mt-1">{new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                ))}
              </div>
            )}
          </ThemeCard>
        </div>
      )}

      {/* Course Content */}
      {enrolled && lessons.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ThemeCard className="p-4 sticky top-20">
              <h3 className="font-semibold text-white mb-1">Course Content</h3><p className="text-xs text-gray-500 mb-4">{lessons.length} lessons • {getTotalDuration()} min</p>
              <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
                {lessons.map((lesson, idx) => {
                  const completed = isLessonCompleted(lesson.id), isCurrent = currentIndex === idx
                  return (
                    <button key={lesson.id} onClick={() => goToLesson(idx)} className={`w-full text-left p-3 rounded-lg transition-all group ${isCurrent ? 'bg-purple-600/30 border border-purple-500/50' : 'hover:bg-purple-800/20 border border-transparent'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 flex-shrink-0 ${completed ? 'text-green-400' : isCurrent ? 'text-purple-400' : 'text-gray-500'}`}>{completed ? <CheckCircle className="w-4 h-4" /> : isCurrent ? <Play className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border-2 border-current flex items-center justify-center"><span className="text-[10px] font-bold">{idx + 1}</span></div>}</div>
                        <div className="flex-1 min-w-0"><p className={`text-sm truncate ${completed ? 'text-gray-400 line-through' : isCurrent ? 'text-white font-medium' : 'text-gray-300'}`}>{lesson.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">{lesson.duration > 0 && <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" />{lesson.duration} min</span>}{lesson.video_url && <span className="text-xs text-gray-500 flex items-center gap-1"><Video className="w-3 h-3" /></span>}{lesson.content && !lesson.video_url && <span className="text-xs text-gray-500 flex items-center gap-1"><FileText className="w-3 h-3" /></span>}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ThemeCard>
          </div>

          <div className="lg:col-span-2 lesson-content">
            <ThemeCard className="p-6">
              <div className="flex items-center justify-between mb-4"><div><p className="text-xs text-purple-400 mb-1">Lesson {currentIndex + 1} of {lessons.length}</p><h2 className="text-xl font-semibold text-white">{currentLesson?.title}</h2></div>{isLessonCompleted(currentLesson?.id) && <span className="flex items-center gap-1 text-green-400 text-sm"><CheckCircle className="w-4 h-4" /> Completed</span>}</div>
              {currentLesson?.video_url && <div className="aspect-video bg-gray-900 rounded-lg mb-6 overflow-hidden border border-gray-700">{getVideoEmbed(currentLesson.video_url) ? <iframe src={getVideoEmbed(currentLesson.video_url)} className="w-full h-full" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" /> : <video src={currentLesson.video_url} controls className="w-full h-full" controlsList="nodownload" crossOrigin="anonymous"><track kind="captions" /></video>}</div>}
              {currentLesson?.content && <div className="prose prose-invert max-w-none"><div className="text-gray-300 whitespace-pre-wrap leading-relaxed text-sm">{currentLesson.content}</div></div>}
              {!currentLesson?.video_url && !currentLesson?.content && <div className="text-center py-12 text-gray-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>No content for this lesson yet</p></div>}
              <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-700">
                <Button variant="outline" onClick={prevLesson} disabled={currentIndex === 0} className="border-gray-600 text-gray-300 hover:bg-gray-800 disabled:opacity-30"><ArrowLeft className="w-4 h-4 mr-2" />Previous</Button>
                <div className="flex items-center gap-2">{!isLessonCompleted(currentLesson?.id) ? <Button onClick={() => markLessonComplete(currentLesson?.id)} disabled={completing} className="bg-green-600 text-white hover:bg-green-700">{completing ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Completing...</span> : <><CheckCircle className="w-4 h-4 mr-2" />Mark Complete</>}</Button> : <span className="text-green-400 text-sm flex items-center gap-1"><CheckCircle className="w-4 h-4" />Completed ✓</span>}</div>
                <Button variant="outline" onClick={nextLesson} disabled={currentIndex === lessons.length - 1} className="border-purple-600 text-purple-300 hover:bg-purple-800 disabled:opacity-30">Next<ArrowRight className="w-4 h-4 ml-2" /></Button>
              </div>
              <div className="flex justify-center gap-1.5 mt-6">{lessons.map((lesson, idx) => <button key={lesson.id} onClick={() => goToLesson(idx)} className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex ? 'bg-purple-400 w-6' : isLessonCompleted(lesson.id) ? 'bg-green-500' : 'bg-gray-600 hover:bg-gray-500'}`} title={lesson.title} />)}</div>
            </ThemeCard>
          </div>
        </div>
      )}

      {enrolled && lessons.length === 0 && <div className="text-center py-12 bg-purple-900/20 rounded-xl border border-purple-800/50"><FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-purple-300 text-lg">No lessons yet</p><p className="text-gray-500 text-sm">Check back soon!</p></div>}
    </div>
  )
}