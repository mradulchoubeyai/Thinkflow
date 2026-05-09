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
  const messagesEndRef = useRef(null)
  const channelRef = useRef(null)

  // Subscribe to real-time messages
  useEffect(() => {
    if (!user) return

    // Subscribe to all chat message changes
    const channel = supabase
      .channel('chat-room')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          console.log('📩 New message received:', payload.new)
          setMessages((prev) => {
            // Avoid duplicate messages
            if (prev.some((msg) => msg.id === payload.new.id)) {
              return prev
            }
            return [...prev, payload.new]
          })
        }
      )
      .subscribe((status) => {
        console.log('🔌 Chat channel status:', status)
      })

    channelRef.current = channel

    return () => {
      console.log('🔄 Cleaning up chat channel')
      supabase.removeChannel(channel)
    }
  }, [user])

  // Fetch initial messages when chat opens
  useEffect(() => {
    if (isOpen && user) {
      fetchMessages()
    }
  }, [isOpen, user])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchMessages() {
    const oneDayAgo = new Date()
    oneDayAgo.setHours(oneDayAgo.getHours() - 24)

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .gte('created_at', oneDayAgo.toISOString())
      .order('created_at', { ascending: true })
      .limit(100)

    if (error) {
      console.error('Fetch error:', error)
    } else if (data) {
      console.log('📥 Fetched', data.length, 'messages')
      setMessages(data)
    }
  }

  async function sendMessage(e) {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    const messageText = newMessage.trim()
    setSending(true)

    // Optimistic update - add message immediately
    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      user_id: user.id,
      user_email: user.email,
      user_name: user.user_metadata?.full_name || user.email?.split('@')[0],
      message: messageText,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, optimisticMsg])
    setNewMessage('')

    // Send to database
    const { error } = await supabase.from('chat_messages').insert([
      {
        user_id: user.id,
        user_email: user.email,
        user_name: user.user_metadata?.full_name || user.email?.split('@')[0],
        message: messageText,
      },
    ])

    if (error) {
      console.error('Send error:', error)
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== optimisticMsg.id))
      setNewMessage(messageText) // Restore the message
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
          className="bg-purple-600 text-white p-4 rounded-full shadow-lg hover:bg-purple-700 transition hover:scale-110 active:scale-95"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      ) : (
        <div className="bg-gray-900 rounded-xl shadow-2xl w-80 h-96 flex flex-col border border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-700 bg-gray-800 text-white">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span className="font-semibold text-sm">Global Chat</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition p-1 rounded hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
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
                  className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'} ${
                    showAvatar ? 'mt-2' : 'mt-0.5'
                  }`}
                >
                  {showAvatar ? (
                    <UserHoverCard userId={msg.user_id}>
                      <div
                        className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold cursor-pointer ${
                          isOwn ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'
                        }`}
                      >
                        {msg.user_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    </UserHoverCard>
                  ) : (
                    <div className="w-7 h-7 flex-shrink-0" />
                  )}

                  <div className={`group relative max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
                    {showAvatar && (
                      <div className={`text-xs mb-0.5 px-1 ${isOwn ? 'text-right' : 'text-left'}`}>
                        <UserHoverCard userId={msg.user_id}>
                          <span
                            className={`cursor-pointer font-semibold hover:underline ${
                              isOwn ? 'text-purple-300' : 'text-blue-300'
                            }`}
                          >
                            {isOwn ? 'You' : msg.user_name}
                          </span>
                        </UserHoverCard>
                        <span className="text-gray-500 ml-1 text-[10px] opacity-0 group-hover:opacity-100 transition">
                          {formatTime(msg.created_at)}
                        </span>
                      </div>
                    )}
                    <div
                      className={`rounded-2xl px-3 py-1.5 text-sm break-words ${
                        isOwn
                          ? 'bg-purple-600 text-white rounded-br-md'
                          : 'bg-gray-800 text-gray-100 rounded-bl-md'
                      }`}
                    >
                      <p>{msg.message}</p>
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t border-gray-700 p-2 flex gap-2 bg-gray-800">
            <input
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              disabled={sending}
              maxLength={500}
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="bg-purple-600 text-white rounded-lg px-3 py-1.5 text-sm hover:bg-purple-700 transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}