import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { MessageCircle, X, Send } from 'lucide-react'

export default function FloatingChat() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    fetchMessages()
    const subscription = supabase
      .channel('chat_messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => setMessages(prev => [...prev, payload.new])
      )
      .subscribe()
    return () => subscription.unsubscribe()
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchMessages() {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(50)
    if (data) setMessages(data)
  }

  async function sendMessage(e) {
    e.preventDefault()
    if (!newMessage.trim()) return
    setSending(true)
    await supabase.from('chat_messages').insert([{
      user_id: user.id,
      user_email: user.email,
      user_name: user.user_metadata?.full_name || user.email.split('@')[0],
      message: newMessage.trim()
    }])
    setNewMessage('')
    setSending(false)
  }

  if (!user) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-purple-600 text-white p-4 rounded-full shadow-lg hover:bg-purple-700 transition"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      ) : (
        <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl shadow-xl w-80 h-96 flex flex-col border border-purple-800/50">
          <div className="flex justify-between items-center p-3 border-b border-purple-800/50 bg-purple-800/50 text-white rounded-t-xl">
            <span className="font-semibold">Global Chat</span>
            <button onClick={() => setIsOpen(false)} className="hover:opacity-80 text-purple-300 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.user_id === user.id ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg px-3 py-1 text-sm ${
                  msg.user_id === user.id 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-purple-800/50 text-gray-200'
                }`}>
                  <p className="text-xs opacity-75">{msg.user_name}</p>
                  <p>{msg.message}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={sendMessage} className="border-t border-purple-800/50 p-2 flex gap-1">
            <input
              type="text"
              placeholder="Message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 bg-purple-800/50 border border-purple-700 rounded-lg px-2 py-1 text-sm text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              disabled={sending}
            />
            <button 
              type="submit" 
              disabled={sending || !newMessage.trim()} 
              className="bg-purple-600 text-white rounded-lg px-3 py-1 text-sm hover:bg-purple-700 transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}