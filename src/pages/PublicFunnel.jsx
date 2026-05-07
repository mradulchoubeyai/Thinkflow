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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-purple-600">Loading...</p>
      </div>
    </div>
  )
  
  if (!funnel) return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-purple-800 mb-2">Funnel not found</h1>
        <p className="text-purple-600">The funnel you're looking for doesn't exist or has been removed.</p>
      </div>
    </div>
  )

  // NEW: Check for Simple Editor design_html first
  if (funnel.content?.design_html && funnel.content.design_html.trim() !== '') {
    return (
      <div 
        className="min-h-screen"
        style={{ 
          backgroundColor: funnel.content.design?.backgroundColor || '#ffffff',
          fontFamily: funnel.content.design?.fontFamily || 'Inter, system-ui, sans-serif'
        }}
      >
        <div dangerouslySetInnerHTML={{ __html: funnel.content.design_html }} />
      </div>
    )
  }

  // Check for Page Builder blocks
  if (funnel.content?.blocks && funnel.content?.blocks.length > 0) {
    const { blocks, design } = funnel.content
    return (
      <div 
        className="min-h-screen"
        style={{ 
          backgroundColor: design?.backgroundColor || '#ffffff',
          fontFamily: design?.fontFamily || 'Inter, system-ui, sans-serif'
        }}
      >
        <div className="max-w-5xl mx-auto px-4 py-8">
          {blocks.map((block) => renderBlock(block, design))}
        </div>
      </div>
    )
  }

  // Check for AI-generated HTML
  if (funnel.content?.html && funnel.content.html.trim() !== '') {
    return (
      <div dangerouslySetInnerHTML={{ __html: funnel.content.html }} />
    )
  }

  // Fallback for old JSON-based funnels
  return renderLegacyFunnel(funnel)
}

// Helper function to render Page Builder blocks
function renderBlock(block, design) {
  switch(block.type) {
    case 'hero':
      return (
        <div key={block.id} className="text-center py-16">
          <h1 className="text-4xl md:text-5xl font-bold" style={{ color: design?.primaryColor || '#7c3aed' }}>
            {block.content.heading}
          </h1>
          <p className="text-xl text-gray-600 mt-4">{block.content.subheading}</p>
          <button className="mt-6 px-6 py-2 rounded-lg text-white transition" style={{ backgroundColor: design?.primaryColor || '#7c3aed' }}>
            {block.content.buttonText}
          </button>
        </div>
      )
    case 'text':
      return (
        <div key={block.id} className="py-8">
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: block.content.content?.replace(/\n/g, '<br/>') }} />
        </div>
      )
    case 'cta':
      return (
        <div key={block.id} className="text-center py-16 bg-purple-50 rounded-xl">
          <h2 className="text-3xl font-bold text-gray-800">{block.content.heading}</h2>
          <button className="mt-6 px-8 py-3 rounded-lg text-white transition" style={{ backgroundColor: design?.primaryColor || '#7c3aed' }}>
            {block.content.buttonText}
          </button>
        </div>
      )
    default:
      return null
  }
}

// Fallback for legacy funnels
function renderLegacyFunnel(funnel) {
  const content = funnel.content || { sections: [] }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-purple-800 mb-4">{funnel.title}</h1>
          <div className="w-24 h-1 bg-purple-600 mx-auto rounded-full"></div>
        </div>
        
        {content.sections && content.sections.map((section, idx) => {
          switch (section.type) {
            case 'hero':
              return (
                <div key={idx} className="text-center my-16">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">{section.heading}</h2>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">{section.text}</p>
                  {section.buttonText && (
                    <button className="mt-8 bg-purple-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-purple-700 transition shadow-md">
                      {section.buttonText}
                    </button>
                  )}
                </div>
              )
            default:
              return (
                <div key={idx} className="my-8 p-6 bg-white rounded-xl shadow-sm border border-purple-100">
                  <p className="text-gray-700">{section.text || 'Section'}</p>
                </div>
              )
          }
        })}
      </div>
    </div>
  )
}