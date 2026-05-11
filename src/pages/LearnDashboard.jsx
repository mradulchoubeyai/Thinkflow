// src/pages/LearnDashboard.jsx
import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ThemeCard from '../components/ui/ThemeCard'
import { 
  BookOpen, Play, Trophy, Clock, GraduationCap,
  Send, Bot, X, User, PlusCircle
} from 'lucide-react'

export default function LearnDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [enrollments, setEnrollments] = useState([])
  const [allCourses, setAllCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')
  const [enrolling, setEnrolling] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState(null)
  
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

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatMessages])

  async function fetchData() {
    setLoading(true)
    const { data: enrollData } = await supabase.from('enrollments').select('*').eq('student_id', user?.id).order('created_at', { ascending: false })
    if (enrollData?.length > 0) {
      const courseIds = enrollData.map(e => e.course_id)
      const { data: courseData } = await supabase.from('courses').select('*').in('id', courseIds)
      setEnrollments(enrollData.map(e => ({ ...e, courses: courseData?.find(c => c.id === e.course_id) || null })))
    } else setEnrollments([])
    const { data: courseData } = await supabase.from('courses').select('*').eq('published', true).order('created_at', { ascending: false })
    if (courseData) setAllCourses(courseData)
    setLoading(false)
  }

  function handleEnroll(course) {
    if (course.price === 0) enrollFree(course)
    else navigate(`/checkout/course/${course.id}`)
  }

  async function enrollFree(course) {
    setEnrolling(course.id)
    const { error: enrollError } = await supabase.from('enrollments').insert([{ course_id: course.id, student_id: user?.id, progress: 0, completed_lessons: [] }])
    if (enrollError) { alert('Enrollment failed: ' + enrollError.message); setEnrolling(null); return }
    await supabase.from('invoices').insert([{ user_id: course.user_id, course_id: course.id, amount: course.price || 0, status: 'paid', type: 'course_purchase' }])
    alert('✅ Successfully enrolled!')
    setEnrolling(null)
    fetchData()
  }

  async function handleChatSend(e) {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    const msg = chatInput.trim(); setChatInput(''); setChatMessages(prev => [...prev, { role: 'user', content: msg }]); setChatLoading(true)
    try {
      const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: `You are Thinkora Learn's AI tutor. Be clear and encouraging.` }, ...chatMessages, { role: 'user', content: msg }], temperature: 0.7, max_tokens: 1000 }),
      })
      const data = await response.json()
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.choices[0]?.message?.content || 'Sorry!' }])
    } catch { setChatMessages(prev => [...prev, { role: 'assistant', content: 'Oops! Try again.' }]) }
    setChatLoading(false)
  }

  const inProgress = enrollments.filter(e => e.progress < 100)
  const completed = enrollments.filter(e => e.progress === 100)
  const enrolledCourseIds = enrollments.map(e => e.course_id)
  const availableCourses = allCourses.filter(c => !enrolledCourseIds.includes(c.id))

  // Get unique categories from available courses
  const categories = ['All', ...new Set(availableCourses.map(c => c.category || 'General').filter(Boolean))]
  const filteredCourses = selectedCategory && selectedCategory !== 'All' 
    ? availableCourses.filter(c => (c.category || 'General') === selectedCategory)
    : availableCourses

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div></div>

  return (
    <div>
      <div className="mb-8"><p className="text-blue-400 text-sm font-medium mb-1">{greeting}</p><h1 className="text-3xl font-bold text-white">{user?.user_metadata?.full_name || 'Learner'}</h1><p className="text-gray-400 mt-1">Continue your learning journey</p></div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ThemeCard className="hover:border-blue-600/50 transition"><BookOpen className="w-5 h-5 text-blue-400 mb-2" /><p className="text-2xl font-bold text-white">{enrollments.length}</p><p className="text-gray-400 text-xs">Enrolled</p></ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition"><Play className="w-5 h-5 text-green-400 mb-2" /><p className="text-2xl font-bold text-white">{inProgress.length}</p><p className="text-gray-400 text-xs">In Progress</p></ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition"><Trophy className="w-5 h-5 text-amber-400 mb-2" /><p className="text-2xl font-bold text-white">{completed.length}</p><p className="text-gray-400 text-xs">Completed</p></ThemeCard>
        <ThemeCard className="hover:border-blue-600/50 transition"><GraduationCap className="w-5 h-5 text-purple-400 mb-2" /><p className="text-2xl font-bold text-white">{availableCourses.length}</p><p className="text-gray-400 text-xs">Available</p></ThemeCard>
      </div>

      {inProgress.length > 0 && (
        <div className="mb-8"><h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><Play className="w-5 h-5 text-blue-400" /> Continue Learning</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{inProgress.map(e => (
            <Link key={e.id} to={`/learn/courses/${e.course_id}`}><ThemeCard className="hover:border-blue-600/50 transition group"><div className="flex items-center gap-3 mb-3"><div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center"><BookOpen className="w-5 h-5 text-blue-400" /></div><div className="flex-1 min-w-0"><h3 className="text-white font-medium truncate">{e.courses?.title}</h3></div></div><div className="w-full bg-gray-700 rounded-full h-1.5 mb-2"><div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${e.progress}%` }} /></div><span className="text-blue-400 text-xs">{e.progress}% complete</span></ThemeCard></Link>
          ))}</div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="mb-8"><h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-400" /> Completed</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{completed.map(e => (
            <ThemeCard key={e.id} className="border-green-800/30"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">🏆</div><div className="flex-1 min-w-0"><h3 className="text-white font-medium truncate">{e.courses?.title}</h3><p className="text-green-400 text-xs">Completed!</p></div></div></ThemeCard>
          ))}</div>
        </div>
      )}

      {/* Browse Courses with Categories */}
      {availableCourses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><GraduationCap className="w-5 h-5 text-blue-400" /> Browse Courses</h2>
          {/* Category Pills */}
          {categories.length > 1 && (
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat === 'All' ? null : cat)}
                  className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition ${(cat === 'All' && !selectedCategory) || selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {cat}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map(course => (
              <ThemeCard key={course.id} className="hover:border-blue-600/50 transition overflow-hidden p-0">
                <div className="h-32 bg-gradient-to-br from-blue-900/40 to-indigo-900/40 flex items-center justify-center"><BookOpen className="w-10 h-10 text-blue-600/50" /></div>
                <div className="p-4">
                  <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded-full">{course.category || 'General'}</span>
                  <h3 className="text-white font-medium truncate mt-2">{course.title}</h3>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{course.description || 'No description'}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className={`font-bold text-sm ${course.price === 0 ? 'text-green-400' : 'text-blue-400'}`}>{course.price === 0 ? 'Free' : `₹${course.price}`}</span>
                    <button onClick={() => handleEnroll(course)} disabled={enrolling === course.id}
                      className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition ${course.price === 0 ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'} disabled:opacity-50`}>
                      {enrolling === course.id ? '...' : <><PlusCircle className="w-3.5 h-3.5" />{course.price === 0 ? 'Enroll Free' : 'Buy Course'}</>}
                    </button>
                  </div>
                </div>
              </ThemeCard>
            ))}
          </div>
        </div>
      )}

      {allCourses.length === 0 && enrollments.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-r from-blue-900/20 to-indigo-900/20 rounded-2xl border border-blue-800/50"><GraduationCap className="w-16 h-16 text-gray-600 mx-auto mb-4" /><h2 className="text-xl font-bold text-white mb-2">No Courses Yet</h2><p className="text-gray-400 text-sm">Check back soon!</p></div>
      )}

      <button onClick={() => setChatOpen(!chatOpen)} className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition hover:scale-110">{chatOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}</button>

      {chatOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-80 md:w-96 bg-gray-900 rounded-xl shadow-2xl border border-blue-700/50 overflow-hidden">
          <div className="bg-blue-600 px-4 py-3 flex items-center justify-between"><div className="flex items-center gap-2"><Bot className="w-5 h-5 text-white" /><div><p className="text-white font-semibold text-sm">AI Learning Assistant</p><p className="text-blue-200 text-xs">Ask doubts, get explanations</p></div></div><button onClick={() => setChatOpen(false)} className="text-blue-200 hover:text-white"><X className="w-4 h-4" /></button></div>
          <div className="h-80 overflow-y-auto p-4 space-y-3">{chatMessages.map((msg, idx) => (<div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-gray-800 text-gray-100 rounded-bl-md'}`}><div className="flex items-center gap-1.5 mb-1">{msg.role === 'assistant' ? <Bot className="w-3.5 h-3.5 text-blue-400" /> : <User className="w-3.5 h-3.5 text-blue-300" />}<span className="text-xs opacity-70">{msg.role === 'assistant' ? 'AI Tutor' : 'You'}</span></div><p className="whitespace-pre-wrap">{msg.content}</p></div></div>))}
            {chatLoading && <div className="flex justify-start"><div className="bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3"><div className="flex gap-1"><div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" /><div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div></div></div>}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleChatSend} className="border-t border-gray-700 p-3 flex gap-2"><input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask a doubt..." className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={chatLoading} /><button type="submit" disabled={chatLoading || !chatInput.trim()} className="bg-blue-600 text-white rounded-lg px-3 py-2 hover:bg-blue-700 transition disabled:opacity-50"><Send className="w-4 h-4" /></button></form>
        </div>
      )}
    </div>
  )
}