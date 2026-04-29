import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'

export default function Instagram() {
  const [accounts, setAccounts] = useState([])
  const [templates, setTemplates] = useState([])
  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [accountsRes, templatesRes, messagesRes] = await Promise.all([
        supabase.from('instagram_accounts').select('*'),
        supabase.from('instagram_templates').select('*'),
        supabase.from('instagram_messages').select('*, leads(name, email)').order('sent_at', { ascending: false }).limit(50)
      ])
      if (!accountsRes.error) setAccounts(accountsRes.data || [])
      if (!templatesRes.error) setTemplates(templatesRes.data || [])
      if (!messagesRes.error) setMessages(messagesRes.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    }
    setLoading(false)
  }

  async function connectInstagram() {
    alert('Instagram connection will open OAuth window. For demo, creating a mock account.')
    
    const { error } = await supabase
      .from('instagram_accounts')
      .insert([{
        instagram_id: 'mock_' + Date.now(),
        username: 'demo_instagram_user',
        access_token: 'mock_token'
      }])
    
    if (!error) {
      alert('Instagram account connected!')
      fetchData()
    } else {
      alert('Error: ' + error.message)
    }
  }

  async function sendInstagramMessage() {
    if (!messageText && !selectedTemplate) {
      alert('Please enter a message or select a template')
      return
    }

    setSending(true)

    let finalMessage = messageText
    if (selectedTemplate) {
      const template = templates.find(t => t.id === selectedTemplate)
      if (template) finalMessage = template.content
    }

    const { error } = await supabase
      .from('instagram_messages')
      .insert([{
        instagram_user_id: 'mock_user',
        instagram_username: 'demo_user',
        message: finalMessage,
        direction: 'outbound'
      }])

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('Instagram message sent!')
      setMessageText('')
      setSelectedTemplate('')
      fetchData()
    }
    setSending(false)
  }

  if (loading) return <div className="p-8 text-center text-gray-600">Loading Instagram data...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Instagram Integration</h1>
        {accounts.length === 0 && (
          <Button 
            onClick={connectInstagram}
            className="bg-gray-800 text-white hover:bg-gray-700"
          >
            Connect Instagram Account
          </Button>
        )}
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl">📸</span>
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">No Instagram Account Connected</h3>
          <p className="text-gray-500 mb-4">Connect your Instagram business account to send messages</p>
          <Button 
            onClick={connectInstagram}
            className="bg-gray-800 text-white hover:bg-gray-700"
          >
            Connect Instagram
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column - Connected Accounts */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Connected Accounts</h2>
            {accounts.map(account => (
              <div key={account.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm">📸</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">@{account.username}</p>
                  <p className="text-xs text-gray-500">Connected</p>
                </div>
              </div>
            ))}

            <div className="mt-6 pt-4 border-t border-gray-200">
              <h3 className="font-medium text-gray-800 mb-3">Message Templates</h3>
              {templates.map(t => (
                <div key={t.id} className="p-3 text-sm bg-gray-50 rounded-lg mb-2 border border-gray-100">
                  <p className="font-medium text-gray-800">{t.name}</p>
                  <p className="text-gray-600 truncate">{t.content}</p>
                </div>
              ))}
              {templates.length === 0 && (
                <p className="text-sm text-gray-500 mb-3">No templates yet. Add your first template.</p>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2 w-full border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                + Add Template
              </Button>
            </div>
          </div>

          {/* Right Column - Send Message */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Send Instagram Message</h2>
            
            <div className="space-y-4">
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-700"
              >
                <option value="">Select template...</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>

              <textarea
                placeholder="Or type custom message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-700"
              />

              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Instagram username"
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-700"
                />
                <Button 
                  onClick={sendInstagramMessage} 
                  disabled={sending}
                  className="bg-gray-800 text-white hover:bg-gray-700"
                >
                  {sending ? 'Sending...' : 'Send'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Messages */}
      <div className="mt-8">
        <h2 className="font-semibold text-gray-800 mb-4">Recent Messages</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-center text-gray-500 py-8 bg-white rounded-xl border border-gray-200">No messages yet</p>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-800">@{msg.instagram_username}</p>
                    <p className="text-sm text-gray-600 mt-1">{msg.message}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    msg.direction === 'outbound' 
                      ? 'bg-gray-100 text-gray-700' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {msg.direction}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(msg.sent_at).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}