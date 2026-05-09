// src/pages/FloatingChat.jsx
import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { MessageCircle, X, Send } from 'lucide-react'
import UserHoverCard from '../components/UserHoverCard'

export default function FloatingChat() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef(null)
  const chatBodyRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    fetchMessages()
    
    const subscription = supabase
      .channel('chat_messages')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          setMessages(prev => [...prev, payload.new])
        }
      )
      .subscribe()
    
    return () => {
      subscription.unsubscribe()
    }
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchMessages() {
    // Only fetch messages from last 24 hours
    const oneDayAgo = new Date()
    oneDayAgo.setHours(oneDayAgo.getHours() - 24)
    
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .gte('created_at', oneDayAgo.toISOString())
      .order('created_at', { ascending: true })
      .limit(100)
    
    if (data) setMessages(data)
    if (error) console.error('Fetch error:', error)
  }

  async function sendMessage(e) {
    e.preventDefault()
    if (!newMessage.trim() || sending) return
    
    setSending(true)
    setError('')
    
    const messageData = {
      user_id: user.id,
      user_email: user.email,
      user_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Anonymous',
      message: newMessage.trim()
    }
    
    console.log('📤 Sending message:', messageData)
    
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([messageData])
      .select()
      .single()
    
    if (error) {
      console.error('❌ Send error:', error)
      setError(error.message)
    } else {
      console.log('✅ Message sent:', data)
      setNewMessage('')
    }
    
    setSending(false)
  }

  function formatTime(dateString) {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  if (!user) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-purple-600 text-white p-4 rounded-full shadow-lg hover:bg-purple-700 transition hover:scale-110 active:scale-95 relative"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></span>
        </button>
      ) : (
        <div className="bg-gray-900 rounded-xl shadow-2xl w-80 h-96 flex flex-col border border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-700 bg-gray-800 text-white">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span className="font-semibold text-sm">Global Chat</span>
              <span className="text-xs text-gray-400">({messages.length})</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-gray-400 hover:text-white transition p-1 rounded hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div 
            ref={chatBodyRef}
            className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin scrollbar-thumb-gray-700"
          >
            {messages.length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No messages yet</p>
                <p className="text-xs">Be the first to say something!</p>
              </div>
            )}
            {messages.map((msg, index) => {
              const isOwn = msg.user_id === user.id
              const showAvatar = index === 0 || messages[index - 1]?.user_id !== msg.user_id
              
              return (
                <div 
                  key={msg.id} 
                  className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'} ${showAvatar ? 'mt-2' : 'mt-0.5'}`}
                >
                  {/* Avatar */}
                  {showAvatar ? (
                    <UserHoverCard userId={msg.user_id}>
                      <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold cursor-pointer ${
                        isOwn 
                          ? 'bg-purple-600 text-white' 
                          : 'bg-gray-700 text-gray-300'
                      }`}>
                        {msg.user_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    </UserHoverCard>
                  ) : (
                    <div className="w-7 h-7 flex-shrink-0" />
                  )}

                  {/* Message Bubble */}
                  <div className={`group relative max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
                    {showAvatar && (
                      <div className={`text-xs mb-0.5 px-1 ${isOwn ? 'text-right' : 'text-left'}`}>
                        <UserHoverCard userId={msg.user_id}>
                          <span className={`cursor-pointer font-semibold hover:underline ${
                            isOwn ? 'text-purple-300' : 'text-blue-300'
                          }`}>
                            {isOwn ? 'You' : msg.user_name}
                          </span>
                        </UserHoverCard>
                        <span className="text-gray-500 ml-1 text-[10px] opacity-0 group-hover:opacity-100 transition">
                          {formatTime(msg.created_at)}
                        </span>
                      </div>
                    )}
                    <div className={`rounded-2xl px-3 py-1.5 text-sm break-words ${
                      isOwn 
                        ? 'bg-purple-600 text-white rounded-br-md' 
                        : 'bg-gray-800 text-gray-100 rounded-bl-md'
                    }`}>
                      <p>{msg.message}</p>
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {error && (
            <div className="px-3 py-1 bg-red-900/50 text-red-300 text-xs">
              {error}
            </div>
          )}

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t border-gray-700 p-2 flex gap-2 bg-gray-800">
            <input
              type="text"
              placeholder={`Message #global-chat`}
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value)
                setError('')
              }}
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={sending}
              maxLength={500}
            />
            <button 
              type="submit" 
              disabled={sending || !newMessage.trim()} 
              className="bg-purple-600 text-white rounded-lg px-3 py-1.5 text-sm hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              {sending ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}