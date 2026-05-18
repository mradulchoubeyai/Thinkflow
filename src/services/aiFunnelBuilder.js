// src/services/aiFunnelBuilder.js
export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY

  console.log('🚀 Generating funnel…')
  console.log('🎨 Style:', style)
  console.log('🔑 Key present:', !!GROQ_API_KEY)

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY')
    return getFallbackWebsite(description, style)
  }

  const stylePrompts = {
    modern: 'sleek modern glassmorphism, purple/violet gradient bg, white text, backdrop-blur cards',
    elegant: 'luxury elegant, amber/cream colors, serif font, gold accents',
    bold: 'edgy dark mode, black bg, neon pink/purple accents',
    minimal: 'clean minimalist, white bg, black text, generous whitespace',
    corporate: 'professional B2B, navy/blue palette, trust-building',
    restaurant: 'warm food photography vibes, amber/warm tones',
    ecommerce: 'conversion-optimized shop, orange CTAs, product grid',
    creative: 'portfolio/agency, asymmetric layout, colorful gradient accents',
  }

  const systemPrompt = `You are a conversion-focused web developer. Generate a complete, mobile-first HTML landing page with navigation, hero, benefits, social proof, lead form, and footer. Use Tailwind CSS CDN. Style: ${stylePrompts[style] || stylePrompts.modern}. Return ONLY the HTML.`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Create a landing page for: ${description}` }
        ],
        temperature: 0.7,
        max_tokens: 4096,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('❌ Groq error:', response.status, err)
      throw new Error(`Groq API ${response.status}`)
    }

    const data = await response.json()
    let html = data.choices[0]?.message?.content || ''
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()

    if (!html || html.length < 200) throw new Error('Generated HTML too short')

    console.log('✅ Funnel generated, length:', html.length)
    return html
  } catch (error) {
    console.error('❌ Generation failed:', error.message)
    return getFallbackWebsite(description, style)
  }
}

function getFallbackWebsite(description, style) {
  const name = description.split(' ').slice(0, 4).join(' ')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${name}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white min-h-screen"><nav class="bg-black/30 backdrop-blur p-4"><span class="font-bold">${name}</span></nav><section class="max-w-4xl mx-auto py-24 text-center"><h1 class="text-5xl font-bold">${description}</h1><a href="#" class="inline-block mt-8 bg-purple-600 px-8 py-3 rounded-xl font-semibold">Get Started</a></section></body></html>`
}