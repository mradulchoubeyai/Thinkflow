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

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  )
  
  if (!funnel) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Funnel not found</h1>
        <p className="text-gray-600">The funnel you're looking for doesn't exist or has been removed.</p>
      </div>
    </div>
  )

  const content = funnel.content || { sections: [] }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{funnel.title}</h1>
          <div className="w-24 h-1 bg-gray-800 mx-auto rounded-full"></div>
        </div>

        {/* Dynamic Sections */}
        {content.sections && content.sections.map((section, idx) => {
          switch (section.type) {
            case 'hero':
              return (
                <div key={idx} className="text-center my-16">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">{section.heading}</h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">{section.text}</p>
                  {section.buttonText && (
                    <button className="mt-8 bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition shadow-md">
                      {section.buttonText}
                    </button>
                  )}
                </div>
              )
            
            case 'features':
              return (
                <div key={idx} className="my-16">
                  <div className="grid md:grid-cols-3 gap-8">
                    {section.items?.map((item, i) => (
                      <div key={i} className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                        <div className="text-4xl mb-4">✨</div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.title}</h3>
                        <p className="text-gray-600">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            
            case 'testimonial':
              return (
                <div key={idx} className="my-16 bg-gray-800 rounded-2xl p-8 md:p-12 text-center">
                  <p className="text-xl md:text-2xl text-white italic mb-4">"{section.quote}"</p>
                  <p className="text-gray-300 font-medium">— {section.author}</p>
                </div>
              )
            
            case 'cta':
              return (
                <div key={idx} className="my-16 text-center">
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">{section.heading}</h2>
                  <button className="bg-gray-800 text-white px-10 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition">
                    {section.buttonText}
                  </button>
                </div>
              )
            
            default:
              return (
                <div key={idx} className="my-8 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                  <p className="text-gray-700">{section.text || 'Section'}</p>
                </div>
              )
          }
        })}

        {/* Lead Capture Form */}
        {!submitted ? (
          <div className="mt-16 p-8 bg-white rounded-xl shadow-lg border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-800 text-center mb-6">Get Started</h3>
            <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                  placeholder="+91 98765 43210"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Get Started'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-16 p-8 bg-green-50 border border-green-200 rounded-xl text-center">
            <div className="text-4xl mb-3">✓</div>
            <h3 className="text-xl font-semibold text-green-800 mb-2">Thank You!</h3>
            <p className="text-green-700">We'll be in touch shortly.</p>
          </div>
        )}
      </div>
    </div>
  )
}