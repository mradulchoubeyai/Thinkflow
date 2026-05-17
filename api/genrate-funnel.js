// api/generate-funnel.js
const ALLOWED_ORIGINS = [
  'https://thinkora1803.vercel.app',
  'https://thinkora.com',
  'https://www.thinkora.com',
  process.env.NODE_ENV === 'development' ? 'http://localhost:5173' : null,
].filter(Boolean)

const GROQ_API_KEY = process.env.GROQ_API_KEY

export default async function handler(req, res) {
  // CORS
  const origin = req.headers.origin
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  if (!GROQ_API_KEY) {
    console.error('Missing GROQ_API_KEY')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  const { description, style = 'modern' } = req.body
  if (!description || description.trim().length < 10) {
    return res.status(400).json({ error: 'Description must be at least 10 characters' })
  }

  const stylePrompts = {
    modern: 'sleek modern glassmorphism, purple/violet gradient bg, white text, backdrop-blur cards',
    elegant: 'luxury elegant, amber/cream colors, Playfair Display serif font, gold accents',
    bold: 'edgy dark mode, black bg, neon pink/purple accents, large bold typography',
    minimal: 'clean minimalist, white bg, black text, generous whitespace, no decoration',
    corporate: 'professional B2B, navy/blue palette, trust-building, data-forward',
    restaurant: 'warm food photography vibes, amber/warm tones, appetizing, script accents',
    ecommerce: 'conversion-optimized shop, orange CTAs, product grid, urgency elements',
    creative: 'portfolio/agency, asymmetric layout, colorful gradient accents, playful',
  }

  const systemPrompt = `You are a conversion-focused web developer. Generate a complete, mobile-first HTML landing page with navigation, hero, benefits, social proof, lead form, and footer. Use Tailwind CSS CDN. Style: ${stylePrompts[style] || stylePrompts.modern}. The form must have a submit handler that captures data. Return ONLY the HTML.`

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
          { role: 'user', content: `Create a landing page for: ${description.trim()}` }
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

    return res.status(200).json({ content: { html } })
  } catch (error) {
    console.error('Funnel generation error:', error.message)
    const name = description.split(' ').slice(0, 4).join(' ')
    const fallback = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white min-h-screen"><nav class="bg-black/30 backdrop-blur border-b border-white/10 sticky top-0 z-50"><div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center"><span class="font-bold text-xl">${name}</span><button class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-semibold transition">Get Started</button></div></nav><section class="max-w-4xl mx-auto px-6 py-24 text-center"><h1 class="text-5xl md:text-7xl font-bold mb-6 leading-tight">${description}</h1><p class="text-xl text-purple-200 mb-10">Join thousands of customers who trust us to deliver results.</p><button class="bg-purple-600 hover:bg-purple-700 text-white px-10 py-4 rounded-xl text-lg font-bold transition shadow-lg">Start Free Today →</button></section><section class="max-w-5xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-8"><div class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 text-center"><div class="text-4xl mb-4">⚡</div><h3 class="font-bold text-xl mb-3">Lightning Fast</h3><p class="text-purple-200">Get results in record time with our streamlined process.</p></div><div class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 text-center"><div class="text-4xl mb-4">🎯</div><h3 class="font-bold text-xl mb-3">Precision Targeting</h3><p class="text-purple-200">Reach exactly the right audience at the right moment.</p></div><div class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 text-center"><div class="text-4xl mb-4">📈</div><h3 class="font-bold text-xl mb-3">Proven Results</h3><p class="text-purple-200">Our clients see 3x growth within their first 90 days.</p></div></section><section id="lead-form" class="max-w-lg mx-auto px-6 pb-24"><h2 class="text-3xl font-bold text-center mb-8">Get Started Today</h2><form class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 space-y-4"><input name="name" type="text" placeholder="Your Name" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400"><input name="email" type="email" placeholder="Email Address" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400"><input name="phone" type="tel" placeholder="Phone Number" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400"><button type="submit" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl transition text-lg">Get Access Now →</button></form></section><footer class="border-t border-white/10 text-center py-8 text-purple-400 text-sm">© ${new Date().getFullYear()} ${name}. All rights reserved.</footer></body></html>`
    return res.status(200).json({ content: { html: fallback } })
  }
}