import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function PublicFunnel({ slug: propSlug }) {
  const { slug: paramSlug } = useParams()
  const slug = propSlug || paramSlug
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Capture UTM parameters from the URL
  const urlParams = new URLSearchParams(window.location.search)
  const utmSource = urlParams.get('utm_source') || null
  const utmMedium = urlParams.get('utm_medium') || null
  const utmCampaign = urlParams.get('utm_campaign') || null

  useEffect(() => {
    if (slug) {
      fetchFunnel()
    }
  }, [slug])

  async function fetchFunnel() {
    const { data, error } = await supabase
      .from('funnels')
      .select('*')
      .eq('slug', slug)
      .single()
    if (!error) setFunnel(data)
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const { error } = await supabase
      .from('leads')
      .insert([{
        funnel_id: funnel.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign
      }])
    if (!error) {
      setSubmitted(true)
      setFormData({ name: '', email: '', phone: '' })
    } else {
      alert('Error submitting: ' + error.message)
    }
    setSubmitting(false)
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!funnel) return <div className="p-8 text-center">Funnel not found</div>

  const content = funnel.content || { sections: [] }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-center mb-4">{funnel.title}</h1>
        {content.sections && content.sections.map((section, idx) => {
          switch (section.type) {
            case 'hero':
              return (
                <div key={idx} className="text-center my-12">
                  <h2 className="text-3xl font-bold mb-4">{section.heading}</h2>
                  <p className="text-lg text-gray-600">{section.text}</p>
                  {section.buttonText && (
                    <button className="mt-6 bg-blue-600 text-white px-6 py-2 rounded">
                      {section.buttonText}
                    </button>
                  )}
                </div>
              )
            default:
              return (
                <div key={idx} className="my-6">
                  <p className="text-gray-700">{section.text || 'Section'}</p>
                </div>
              )
          }
        })}

        {/* Lead Capture Form */}
        {!submitted ? (
          <div className="mt-12 p-6 bg-white rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-4">Get Started</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-12 p-6 bg-green-50 text-green-800 rounded-lg text-center">
            Thanks! We'll be in touch.
          </div>
        )}
      </div>
    </div>
  )
}