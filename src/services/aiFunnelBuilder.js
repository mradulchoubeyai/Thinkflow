// src/services/aiFunnelBuilder.js

// First try the secure serverless function (no key exposure)
// If that fails, fall back to direct Groq API using VITE_GROQ_API_KEY (temporary)

export async function generateFunnelPage(description, style = 'modern') {
  // Attempt 1: Secure serverless function
  try {
    const response = await fetch('/api/generate-funnel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, style }),
    })

    if (response.ok) {
      const data = await response.json()
      if (data.content?.html) {
        console.log('✅ Funnel generated via secure API')
        return data.content.html
      }
    }
    console.warn('⚠️ Serverless function returned error, falling back to direct API')
  } catch (e) {
    console.warn('⚠️ Serverless function unavailable, falling back to direct API:', e.message)
  }

  // Attempt 2: Fallback to direct Groq API (will be removed after serverless is verified)
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
  if (!GROQ_API_KEY) {
    console.error('❌ No API key available')
    return getFallbackWebsite(description, style)
  }

  console.log('🚀 Generating via direct API (fallback)...')
  return await generateDirect(description, style, GROQ_API_KEY)
}

// Direct API call (temporary fallback)
async function generateDirect(description, style, apiKey) {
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

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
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

  if (!response.ok) throw new Error(`Groq API ${response.status}`)
  const data = await response.json()
  let html = data.choices[0]?.message?.content || ''
  html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()
  if (!html || html.length < 200) throw new Error('Generated HTML too short')
  return html
}

// Fallback static template (in case both methods fail)
function getFallbackWebsite(description, style) {
  const name = description.split(' ').slice(0, 4).join(' ')
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${name}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white min-h-screen"><nav class="bg-black/30 backdrop-blur p-4"><span class="font-bold">${name}</span></nav><section class="max-w-4xl mx-auto py-24 text-center"><h1 class="text-5xl font-bold">${description}</h1><a href="#" class="inline-block mt-8 bg-purple-600 px-8 py-3 rounded-xl font-semibold">Get Started</a></section></body></html>`
}