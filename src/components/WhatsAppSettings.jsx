// src/components/WhatsAppSettings.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from './ui/button'
import { CheckCircle, XCircle, ExternalLink, Eye, EyeOff, RefreshCw, Trash2, AlertCircle } from 'lucide-react'

export default function WhatsAppSettings() {
  const [token, setToken] = useState('')
  const [phoneNumberId, setPhoneNumberId] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('whatsapp_api_token, whatsapp_phone_number_id, whatsapp_business_name, whatsapp_connected')
      .eq('id', user.id)
      .single()

    if (data) {
      setToken(data.whatsapp_api_token || '')
      setPhoneNumberId(data.whatsapp_phone_number_id || '')
      setBusinessName(data.whatsapp_business_name || '')
      setConnected(data.whatsapp_connected || false)
    }
  }

  async function saveSettings() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        whatsapp_api_token: token,
        whatsapp_phone_number_id: phoneNumberId,
        whatsapp_business_name: businessName,
        whatsapp_connected: testResult?.success || false,
        updated_at: new Date().toISOString()
      })

    if (error) {
      alert('Error saving: ' + error.message)
    } else {
      alert('✅ WhatsApp settings saved!')
    }
    setSaving(false)
  }

  async function testConnection() {
    if (!token || !phoneNumberId) {
      alert('Please enter both API Token and Phone Number ID')
      return
    }

    setTesting(true)
    setTestResult(null)

    try {
      const response = await fetch(
        `https://graph.facebook.com/v22.0/${phoneNumberId}?fields=display_phone_number,verified_name`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setTestResult({
          success: true,
          phone: data.display_phone_number,
          name: data.verified_name
        })
        setBusinessName(data.verified_name || businessName)
        setConnected(true)
      } else {
        setTestResult({
          success: false,
          error: data.error?.message || 'Connection failed'
        })
        setConnected(false)
      }
    } catch (err) {
      setTestResult({
        success: false,
        error: err.message
      })
      setConnected(false)
    }
    setTesting(false)
  }

  async function disconnect() {
    if (!confirm('Disconnect WhatsApp API? You can reconnect anytime.')) return
    
    const { data: { user } } = await supabase.auth.getUser()
    await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        whatsapp_api_token: '',
        whatsapp_phone_number_id: '',
        whatsapp_connected: false,
        updated_at: new Date().toISOString()
      })

    setToken('')
    setPhoneNumberId('')
    setBusinessName('')
    setConnected(false)
    setTestResult(null)
    alert('WhatsApp API disconnected')
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className={`p-4 rounded-xl border ${
        connected 
          ? 'bg-green-900/30 border-green-700' 
          : 'bg-gray-800/50 border-gray-700'
      }`}>
        <div className="flex items-center gap-3">
          {connected ? (
            <CheckCircle className="w-6 h-6 text-green-400" />
          ) : (
            <AlertCircle className="w-6 h-6 text-gray-400" />
          )}
          <div>
            <h3 className="text-white font-semibold">
              {connected ? 'WhatsApp API Connected' : 'WhatsApp API Not Connected'}
            </h3>
            <p className="text-sm text-gray-400">
              {connected 
                ? `Messages will be sent from ${businessName || 'your business number'} via WhatsApp API`
                : 'Connect your WhatsApp Business API to send messages from your own number'}
            </p>
          </div>
        </div>
      </div>

      {/* Setup Guide */}
      <div className="p-4 bg-blue-900/20 rounded-xl border border-blue-800/50">
        <h4 className="text-blue-400 font-semibold text-sm mb-2">📘 How to get your API credentials</h4>
        <ol className="text-sm text-gray-300 space-y-2">
          <li>1. Go to <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">Meta for Developers <ExternalLink className="w-3 h-3 inline" /></a></li>
          <li>2. Create a Business App or use existing one</li>
          <li>3. Add <strong>WhatsApp</strong> product to your app</li>
          <li>4. Go to <strong>WhatsApp → API Setup</strong></li>
          <li>5. Copy your <strong>Temporary Access Token</strong> (valid 24 hours)</li>
          <li>6. Copy your <strong>Phone Number ID</strong> (under "From" section)</li>
          <li>7. For permanent token: Complete business verification</li>
          <li>8. <strong>Important:</strong> Add recipient numbers as test numbers during testing</li>
        </ol>
      </div>

      {/* Credentials Form */}
      <div className="space-y-4">
        <div>
          <label className="text-sm text-purple-300 mb-1 block">WhatsApp API Token</label>
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="EAAJxxxxxxxxxxxx..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm text-purple-300 mb-1 block">Phone Number ID</label>
          <input
            type="text"
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
            placeholder="123456789012345"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
          />
        </div>

        {connected && businessName && (
          <div className="p-3 bg-green-900/20 rounded-lg border border-green-800/50">
            <p className="text-sm text-green-400">
              ✅ Verified Business: <strong>{businessName}</strong>
            </p>
          </div>
        )}

        {testResult && !testResult.success && (
          <div className="p-3 bg-red-900/20 rounded-lg border border-red-800/50">
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <XCircle className="w-4 h-4" />
              <span>{testResult.error}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={testConnection}
            disabled={testing || !token || !phoneNumberId}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {testing ? (
              <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Testing...</>
            ) : (
              'Test Connection'
            )}
          </Button>
          <Button
            onClick={saveSettings}
            disabled={saving}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>

        {connected && (
          <Button
            onClick={disconnect}
            variant="outline"
            className="w-full border-red-600 text-red-400 hover:bg-red-900/20"
          >
            <Trash2 className="w-4 h-4 mr-2" /> Disconnect WhatsApp API
          </Button>
        )}
      </div>

      {/* Info Box */}
      <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
        <h4 className="text-white font-semibold text-sm mb-2">💡 How it works</h4>
        <ul className="text-sm text-gray-400 space-y-2">
          <li>• <strong>API Mode:</strong> Messages sent silently from your WhatsApp Business number</li>
          <li>• <strong>Click-to-Chat:</strong> Opens WhatsApp with pre-filled message (always available)</li>
          <li>• Your leads reply directly to your WhatsApp number</li>
          <li>• During testing: Add up to 5 recipient numbers in Meta dashboard</li>
          <li>• For unlimited sending: Complete Meta business verification</li>
        </ul>
      </div>
    </div>
  )
}