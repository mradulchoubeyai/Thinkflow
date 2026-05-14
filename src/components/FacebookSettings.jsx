// src/components/FacebookSettings.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from './ui/button'
import { CheckCircle, XCircle, ExternalLink, Eye, EyeOff, RefreshCw, Trash2, AlertCircle } from 'lucide-react'

export default function FacebookSettings() {
  const [accessToken, setAccessToken] = useState('')
  const [pageId, setPageId] = useState('')
  const [adAccountId, setAdAccountId] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => { loadSettings() }, [])

  async function loadSettings() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('profiles').select('fb_access_token, fb_page_id, fb_ad_account_id, fb_connected').eq('id', user.id).single()
    if (data) {
      setAccessToken(data.fb_access_token || '')
      setPageId(data.fb_page_id || '')
      setAdAccountId(data.fb_ad_account_id || '')
      setConnected(data.fb_connected || false)
    }
  }

  async function saveSettings() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('profiles').upsert({
      id: user.id, fb_access_token: accessToken, fb_page_id: pageId,
      fb_ad_account_id: adAccountId, fb_connected: testResult?.success || false, updated_at: new Date().toISOString()
    })
    alert(error ? 'Error saving: ' + error.message : '✅ Facebook settings saved!')
    setSaving(false)
  }

  async function testConnection() {
    if (!accessToken) { alert('Enter your access token'); return }
    setTesting(true); setTestResult(null)
    try {
      const response = await fetch(`https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${accessToken}`)
      const data = await response.json()
      if (response.ok) { setTestResult({ success: true, name: data.name, id: data.id }); setConnected(true) }
      else { setTestResult({ success: false, error: data.error?.message || 'Connection failed' }); setConnected(false) }
    } catch (err) { setTestResult({ success: false, error: err.message }); setConnected(false) }
    setTesting(false)
  }

  async function disconnect() {
    if (!confirm('Disconnect Facebook integration?')) return
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('profiles').upsert({ id: user.id, fb_access_token: '', fb_page_id: '', fb_ad_account_id: '', fb_connected: false, updated_at: new Date().toISOString() })
    setAccessToken(''); setPageId(''); setAdAccountId(''); setConnected(false); setTestResult(null)
    alert('Facebook disconnected')
  }

  return (
    <div className="space-y-6">
      <div className={`p-4 rounded-xl border ${connected ? 'bg-green-900/30 border-green-700' : 'bg-gray-800/50 border-gray-700'}`}>
        <div className="flex items-center gap-3">
          {connected ? <CheckCircle className="w-6 h-6 text-green-400" /> : <AlertCircle className="w-6 h-6 text-gray-400" />}
          <div><h3 className="text-white font-semibold">{connected ? 'Facebook Connected' : 'Facebook Not Connected'}</h3><p className="text-sm text-gray-400">{connected ? 'Your Facebook Ads integration is active.' : 'Connect your Meta account to run Facebook ad campaigns.'}</p></div>
        </div>
      </div>

      <div className="p-4 bg-blue-900/20 rounded-xl border border-blue-800/50">
        <h4 className="text-blue-400 font-semibold text-sm mb-2">📘 How to get your credentials</h4>
        <ol className="text-sm text-gray-300 space-y-2">
          <li>1. Go to <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">Meta for Developers <ExternalLink className="w-3 h-3 inline" /></a></li>
          <li>2. Create an app or use existing one</li>
          <li>3. Add <strong>Marketing API</strong> product</li>
          <li>4. Generate <strong>Access Token</strong> with ads_management permission</li>
          <li>5. Get your <strong>Facebook Page ID</strong></li>
          <li>6. Get your <strong>Ad Account ID</strong> (from Ads Manager)</li>
        </ol>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-purple-300 mb-1 block">Facebook Access Token</label>
          <div className="relative"><input type={showToken ? 'text' : 'password'} value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder="EAAJxxxx..." className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-12 text-white placeholder-gray-500 text-sm" /><button type="button" onClick={() => setShowToken(!showToken)} className="absolute right-3 top-2.5 text-gray-400 hover:text-white">{showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
        </div>
        <div><label className="text-sm text-purple-300 mb-1 block">Facebook Page ID</label><input type="text" value={pageId} onChange={(e) => setPageId(e.target.value)} placeholder="123456789" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 text-sm" /></div>
        <div><label className="text-sm text-purple-300 mb-1 block">Ad Account ID</label><input type="text" value={adAccountId} onChange={(e) => setAdAccountId(e.target.value)} placeholder="act_123456789" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 text-sm" /></div>

        {testResult && !testResult.success && <div className="p-3 bg-red-900/20 rounded-lg border border-red-800/50"><div className="flex items-center gap-2 text-red-400 text-sm"><XCircle className="w-4 h-4" /><span>{testResult.error}</span></div></div>}
        {testResult?.success && <div className="p-3 bg-green-900/20 rounded-lg border border-green-800/50"><p className="text-green-400 text-sm">✅ Connected as: <strong>{testResult.name}</strong></p></div>}

        <div className="flex gap-3">
          <Button onClick={testConnection} disabled={testing || !accessToken} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">{testing ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}Test Connection</Button>
          <Button onClick={saveSettings} disabled={saving} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white">Save Settings</Button>
        </div>
        {connected && <Button onClick={disconnect} variant="outline" className="w-full border-red-600 text-red-400 hover:bg-red-900/20"><Trash2 className="w-4 h-4 mr-2" />Disconnect Facebook</Button>}
      </div>
    </div>
  )
}