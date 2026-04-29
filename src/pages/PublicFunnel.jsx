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

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!funnel) return <div className="p-8 text-center">Funnel not found</div>

  // Check if funnel has HTML content from AI generation
  if (funnel.content?.html) {
    // Render the HTML page directly
    return (
      <div dangerouslySetInnerHTML={{ __html: funnel.content.html }} />
    )
  }

  // Fallback for old JSON-based funnels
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
      </div>
    </div>
  )
}