// src/pages/LearnDashboard.jsx
import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  BookOpen, Play, Trophy, Clock, GraduationCap, ChevronRight,
  Send, Bot, X, User, PlusCircle
} from 'lucide-react'

export default function LearnDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [enrollments, setEnrollments] = useState([])
  const [allCourses, setAllCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')
  
  // AI Chatbot states
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: `Hi ${user?.user_metadata?.full_name || 'there'}! I'm your AI learning assistant. Ask me anything about your courses, concepts you're stuck on, or study tips! 📚` }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 17) setGreeting('Good Afternoon')
    else setGreeting('Good Evening')
    fetchData()
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  async function fetchData() {
    setLoading(true)
    
    const { data: enrollData } = await supabase
      .from('enrollments')
      .select('*')
      .eq('student_id', user?.id)
      .order('created_at', { ascending: false })

    if (enrollData && enrollData.length > 0) {
      const courseIds = enrollData.map(e => e.course_id)
      const { data: courseData } = await supabase
        .from('courses')
        .select('*')
        .in('id', courseIds)
      
      const merged = enrollData.map(enrollment => ({
        ...enrollment,
        courses: courseData?.find(c => c.id === enrollment.course_id) || null
      }))
      
      setEnrollments(merged)
    } else {
      setEnrollments([])
    }

    const { data: courseData } = await supabase
      .from('courses')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
    
    if (courseData) setAllCourses(courseData)
    
    setLoading(false)
  }

  function handleEnroll(course) {
    if (course.price === 0) {
      enrollFree(course.id, course.user_id)
    } else {
      navigate(`/checkout/course/${course.id}`)
    }
  }

  async function enrollFree(courseId, coachId) {
    // Create enrollment
    const { error: enrollError } = await supabase
      .from('enrollments')
      .insert([{
        course_id: courseId,
        student_id: user?.id,
        progress: 0,
        completed_lessons: []
      }])

    if (enrollError) {
      alert('Error enrolling: ' + enrollError.message)
      return
    }

    // Create invoice record for coach earnings tracking
    if (coachId) {
      await supabase.from('invoices').insert([{
        user_id: coachId,
        course_id: courseId,
        amount: 0,
        status: 'paid',
        type: 'course_purchase'
      }])
    }

    fetchData()
  }

  async function handleChatSend(e) {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return

    const userMessage = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setChatLoading(true)

    try {
      const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are Thinkora Learn's AI tutor. Help students understand concepts, solve doubts, and provide study tips. Be clear, concise, and encouraging. The student's name is ${user?.user_metadata?.full_name || 'Learner'}.`
            },
            ...chatMessages.map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      })

      const data = await response.json()
      const aiReply = data.choices[0]?.message?.content || 'Sorry, I couldn\'t process that. Try again!'
      setChatMessages(prev => [...prev, { role: 'assistant', content: aiReply }])
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Oops! Something went wrong. Please try again.' }])
    }
    setChatLoading(false)
  }

  const inProgress = enrollments.filter(e => e.progress < 100)
  const completed = enrollments.filter(e => e.progress === 100)
  const enrolledCourseIds = enrollments.map(e => e.course_id)
  const availableCourses = allCourses.filter(c => !enrolledCourseIds.includes(c.id))

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-blue-400 text-sm font-medium mb-1">{greeting}</p>
        <h1 className="text-3xl font-bold text-white">{user?.user_metadata?.full_name || 'Learner'}</h1>
        <p className="text-gray-400 mt-1">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ThemeCard className="hover:border-blue-600/50 transition">
          <BookOpen className="w-5 h-5 text-blue-400 mb-2" />
          <p className="text-2xl font-bold text-white">{enrollments.length}</p>
          <p className="text-gray-400 text-xs">Enrolled</p>
        </ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition">
          <Play className="w-5 h-5 text-green-400 mb-2" />
          <p className="text-2xl font-bold text-white">{inProgress.length}</p>
          <p className="text-gray-400 text-xs">In Progress</p>
        </ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition">
          <Trophy className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-2xl font-bold text-white">{completed.length}</p>
          <p className="text-gray-400 text-xs">Completed</p>
        </ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition">
          <GraduationCap className="w-5 h-5 text-purple-400 mb-2" />
          <p className="text-2xl font-bold text-white">{availableCourses.length}</p>
          <p className="text-gray-400 text-xs">Available</p>
        </ThemeCard>
      </div>

      {/* Continue Learning */}
      {inProgress.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Play className="w-5 h-5 text-blue-400" /> Continue Learning
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inProgress.map((enrollment) => (
              <Link key={enrollment.id} to={`/learn/courses/${enrollment.course_id}`}>
                <ThemeCard className="hover:border-blue-600/50 transition group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">{enrollment.courses?.title}</h3>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5 mb-2">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${enrollment.progress}%` }} />
                  </div>
                  <span className="text-blue-400 text-xs">{enrollment.progress}% complete</span>
                </ThemeCard>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Completed Courses */}
      {completed.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Completed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completed.map((enrollment) => (
              <ThemeCard key={enrollment.id} className="border-green-800/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">🏆</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium truncate">{enrollment.courses?.title}</h3>
                    <p className="text-green-400 text-xs">Completed!</p>
                  </div>
                </div>
              </ThemeCard>
            ))}
          </div>
        </div>
      )}

      {/* Available Courses */}
      {availableCourses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-400" /> Available Courses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableCourses.map((course) => (
              <ThemeCard key={course.id} className="hover:border-blue-600/50 transition overflow-hidden p-0">
                <div className="h-32 bg-gradient-to-br from-blue-900/40 to-indigo-900/40 flex items-center justify-center">
                  <BookOpen className="w-10 h-10 text-blue-600/50" />
                </div>
                <div className="p-4">
                  <h3 className="text-white font-medium truncate">{course.title}</h3>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{course.description || 'No description'}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className={`font-bold text-sm ${course.price === 0 ? 'text-green-400' : 'text-blue-400'}`}>
                      {course.price === 0 ? 'Free' : `₹${course.price}`}
                    </span>
                    <button
                      onClick={() => handleEnroll(course)}
                      className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition ${
                        course.price === 0 
                          ? 'bg-green-600 hover:bg-green-700 text-white' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      {course.price === 0 ? 'Enroll Free' : 'Buy Course'}
                    </button>
                  </div>
                </div>
              </ThemeCard>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {allCourses.length === 0 && enrollments.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-r from-blue-900/20 to-indigo-900/20 rounded-2xl border border-blue-800/50">
          <GraduationCap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">No Courses Yet</h2>
          <p className="text-gray-400 text-sm">Check back soon for new courses!</p>
        </div>
      )}

      {/* AI CHATBOT */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition hover:scale-110 active:scale-95"
      >
        {chatOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
      </button>

      {chatOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-80 md:w-96 bg-gray-900 rounded-xl shadow-2xl border border-blue-700/50 overflow-hidden">
          <div className="bg-blue-600 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-white" />
              <div>
                <p className="text-white font-semibold text-sm">AI Learning Assistant</p>
                <p className="text-blue-200 text-xs">Ask doubts, get explanations</p>
              </div>
            </div>
            <button onClick={() => setChatOpen(false)} className="text-blue-200 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
          <div className="h-80 overflow-y-auto p-4 space-y-3">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-gray-800 text-gray-100 rounded-bl-md'}`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    {msg.role === 'assistant' ? <Bot className="w-3.5 h-3.5 text-blue-400" /> : <User className="w-3.5 h-3.5 text-blue-300" />}
                    <span className="text-xs opacity-70">{msg.role === 'assistant' ? 'AI Tutor' : 'You'}</span>
                  </div>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleChatSend} className="border-t border-gray-700 p-3 flex gap-2">
            <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask a doubt..." className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={chatLoading} />
            <button type="submit" disabled={chatLoading || !chatInput.trim()} className="bg-blue-600 text-white rounded-lg px-3 py-2 hover:bg-blue-700 transition disabled:opacity-50"><Send className="w-4 h-4" /></button>
          </form>
        </div>
      )}
    </div>
  )
}