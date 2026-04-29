import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { CheckCircle } from 'lucide-react' // Ensure you have lucide-react installed

export default function FunnelEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Existing State
  const [funnel, setFunnel] = useState(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // New Custom Domain State
  const [customDomain, setCustomDomain] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [domainVerified, setDomainVerified] = useState(false)
  const [verifyingDomain, setVerifyingDomain] = useState(false)

  useEffect(() => {
    fetchFunnel()
  }, [id])

  async function fetchFunnel() {
    setLoading(true)
    const { data, error } = await supabase
      .from('funnels')
      .select('*')
      .eq('id', id)
      .single()

    if (!error && data) {
      setFunnel(data)
      setTitle(data.title)
      setSlug(data.slug)
      setContent(JSON.stringify(data.content, null, 2))
      // Initialize domain states
      setCustomDomain(data.custom_domain || '')
      setDomainVerified(data.domain_verified || false)
      setVerificationToken(data.verification_token || '')
    }
    setLoading(false)
  }

  async function verifyDomain() {
    if (!customDomain) {
      alert('Please enter a custom domain first')
      return
    }
    setVerifyingDomain(true)
    try {
      const { data, error } = await supabase.functions.invoke('verify-domain', {
        body: { funnel_id: id, domain: customDomain }
      })
      
      if (error) throw error

      if (data.verified) {
        setDomainVerified(true)
        alert('Domain verified successfully!')
      } else {
        alert('Verification pending. Make sure you added the TXT record.')
      }
    } catch (err) {
      alert('Verification failed: ' + err.message)
    } finally {
      setVerifyingDomain(false)
    }
  }

async function handleSave() {
  setSaving(true)
  let parsedContent
  try {
    parsedContent = JSON.parse(content)
  } catch (e) {
    alert('Invalid JSON. Please fix it.')
    setSaving(false)
    return
  }

  // Prepare update object
  const updateData = {
    title,
    slug,
    content: parsedContent,
    custom_domain: customDomain || null,
    domain_verified: customDomain ? true : false   // Auto‑verify
  }

  const { error } = await supabase
    .from('funnels')
    .update(updateData)
    .eq('id', id)

  if (error) {
    alert('Error saving: ' + error.message)
  } else {
    alert('Saved successfully!')
  }
  setSaving(false)
}

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!funnel) return <div className="p-8 text-center">Funnel not found</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Edit Funnel</h1>
        <Button variant="outline" onClick={() => navigate('/funnels')}>
          Back to List
        </Button>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* JSON Editor */}
        <div>
          <label className="block text-sm font-medium mb-1">Content (JSON)</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            className="w-full border rounded-md px-3 py-2 font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Custom Domain Section */}
        <div className="border-t pt-6 mt-4">
          <h2 className="text-lg font-semibold mb-3">Domain Settings</h2>
          <label className="block text-sm font-medium text-gray-700 mb-1">Custom Domain (Optional)</label>
          <input
            type="text"
            placeholder="sales.yourdomain.com"
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          <p className="text-xs text-gray-500 mt-1">
            Point your domain's CNAME to <code>your-app.vercel.app</code> and add a TXT record for verification.
          </p>
          
          {verificationToken && (
            <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-md text-sm">
              <p className="font-medium text-gray-700 mb-1">DNS Verification Required:</p>
              <p className="text-xs text-gray-600">Type: <strong>TXT</strong></p>
              <p className="text-xs text-gray-600">Host: <code>_thinkora.{customDomain}</code></p>
              <p className="text-xs text-gray-600">Value: <code>{verificationToken}</code></p>
            </div>
          )}
          
          <div className="mt-3 flex items-center gap-3">
            <Button 
              type="button" 
              variant="secondary" 
              size="sm"
              onClick={verifyDomain}
              disabled={verifyingDomain}
            >
              {verifyingDomain ? 'Verifying...' : 'Verify DNS'}
            </Button>
            {domainVerified && (
              <span className="text-green-600 text-sm flex items-center gap-1 font-medium">
                <CheckCircle className="w-4 h-4" /> Domain Verified
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t flex gap-3">
          <Button onClick={handleSave} disabled={saving} className="px-8">
            {saving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}