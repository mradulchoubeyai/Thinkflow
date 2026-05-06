import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function PublicFunnel({ slug: propSlug }) {
  const { slug: paramSlug } = useParams()
  const slug = propSlug || paramSlug
  const [funnel, setFunnel] = useState(null)
  const [loading, setLoading] = useState(true)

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
    if (!error) {
      console.log('Funnel data:', data)
      setFunnel(data)
    }
    setLoading(false)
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

  // Check if funnel has HTML content from AI generation
  if (funnel.content?.html) {
    // Render the HTML page directly
    return (
      <div dangerouslySetInnerHTML={{ __html: funnel.content.html }} />
    )
  }

  // Fallback for old JSON-based funnels with improved styling
  const content = funnel.content || { sections: [] }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{funnel.title}</h1>
          <div className="w-24 h-1 bg-gray-800 mx-auto rounded-full"></div>
        </div>
        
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
                      <div key={i} className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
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
      </div>
    </div>
  )
}