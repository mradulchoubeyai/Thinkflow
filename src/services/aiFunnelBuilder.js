// src/services/aiFunnelBuilder.js
export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY

  console.log('🚀 Generating complete website for:', description)
  console.log('🎨 Style:', style)
  console.log('🔑 API Key present:', !!GROQ_API_KEY)

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY environment variable')
    return getFallbackWebsite(description, style)
  }

  const stylePrompts = {
    modern: 'Sleek modern design with glassmorphism effects. Use dark purple/black gradients, glass cards with backdrop-blur, white text, purple accent buttons. Rounded corners (rounded-2xl). Clean sans-serif fonts.',
    elegant: 'Luxurious elegant design with serif fonts, gold (#C9A84C) accents, cream/beige backgrounds, gold borders. Soft shadows, premium feel. Use font-serif, bg-gradient-to-br from-stone-100 to-amber-50.',
    bold: 'Edgy bold design with black background, neon pink (#ff00ff) and purple (#7000ff) accents. Large typography, glowing effects, dark cards with neon borders.',
    minimal: 'Clean minimalist design with white background, black text, lots of whitespace. Simple, Swiss-inspired. Use font-sans, bg-white, text-gray-900, very light shadows.',
    corporate: 'Professional corporate design with navy blue (#1e3a5f) accents, white/light gray backgrounds, clean lines. Trustworthy, traditional business look.',
    restaurant: 'Warm restaurant design with earthy amber/brown tones, serif fonts, appetizing warm colors. Use bg-amber-50, text-brown-800, gold accents.',
    ecommerce: 'Bright ecommerce design with white background, orange (#FF6B35) CTA buttons, product card grids, trust badges. Conversion-focused.',
    creative: 'Artistic creative design with bold cyan/magenta/yellow accents, playful but professional. White background, colorful cards, creative typography.',
    startup: 'Modern startup design with dark mode, neon green (#00ff41) accents, glassmorphism. Tech-forward, futuristic feel with bg-gray-950.',
    luxury: 'Luxury black and gold design. Black background, gold (#C9A84C) text and borders, serif fonts. Exclusive, high-end fashion/jewelry aesthetic.'
  }

  const systemPrompt = `You are a professional web developer. Create a COMPLETE, FULLY FUNCTIONAL, multi-section landing page website in a SINGLE HTML file.

BUSINESS DESCRIPTION: ${description}
DESIGN STYLE: ${stylePrompts[style] || stylePrompts.modern}

CRITICAL INSTRUCTIONS:
- Output ONLY valid HTML code starting with <!DOCTYPE html>
- The HTML MUST be complete with all sections fully written out - NO placeholders, NO "add content here", NO abbreviated sections
- EVERY section must have REAL, detailed content based on the business description
- Use Tailwind CSS CDN: <script src="https://cdn.tailwindcss.com"></script>
- Use Font Awesome CDN for icons: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
- Add smooth scrolling: <style>html{scroll-behavior:smooth}</style>

THE WEBSITE MUST INCLUDE THESE SECTIONS (all fully written out):
1. NAVIGATION BAR - Sticky top, responsive with hamburger menu on mobile, links to all sections
2. HERO SECTION - Big headline about the business, subheadline, CTA button, all centered
3. FEATURES/SERVICES SECTION - 3-4 cards in a grid with icons, titles, and descriptions
4. ABOUT SECTION - Company story, mission statement, 3 value propositions with icons
5. TESTIMONIALS SECTION - 3 customer testimonials with names and stars
6. PRICING SECTION - 3 pricing tiers with features listed
7. CONTACT SECTION - Contact form (name, email, message), phone, email, address
8. FOOTER - Copyright, social media icons, quick links

LAYOUT RULES:
- All sections: max-w-7xl mx-auto px-4 py-16 md:py-24
- Hero: text-center, max-w-4xl mx-auto
- Cards: grid grid-cols-1 md:grid-cols-3 gap-8
- Forms: max-w-lg mx-auto
- Everything centered on mobile

Generate REAL content that matches the business description. Write actual headlines, actual service descriptions, actual testimonials with fake but realistic names. Make it look like a real business website.

The ENTIRE response must be HTML code. No markdown, no backticks, no explanations - JUST THE HTML.`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: systemPrompt }],
        temperature: 0.7,
        max_tokens: 8192,
        top_p: 1,
        stream: false,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', response.status, errorText)
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    let html = data.choices[0]?.message?.content || ''

    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()

    if (!html || html.length < 500) throw new Error('Generated HTML too short')
    if (!html.includes('</html>')) html += '\n</body>\n</html>'

    console.log('✅ Website generated, length:', html.length)
    return html
  } catch (error) {
    console.error('AI generation error:', error)
    return getFallbackWebsite(description, style)
  }
}

function getFallbackWebsite(description, style) {
  const businessName = description.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '')
  const styles = {
    modern: {
      body: 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans',
      card: 'bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8',
      btn: 'bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      nav: 'bg-black/50 backdrop-blur-lg border-b border-white/10',
      heading: 'text-white',
      subtext: 'text-purple-200',
      accent: 'text-purple-400',
      formInput: 'bg-white/10 border border-white/20 text-white placeholder-purple-300',
    },
    elegant: {
      body: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif',
      card: 'bg-white/80 backdrop-blur-sm border border-amber-200 rounded-2xl shadow-xl p-8',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      nav: 'bg-white/90 backdrop-blur-md shadow-sm',
      heading: 'text-amber-900',
      subtext: 'text-gray-600',
      accent: 'text-amber-600',
      formInput: 'bg-white border border-amber-200 text-gray-800 placeholder-gray-400',
    },
    minimal: {
      body: 'bg-white text-gray-900 font-sans',
      card: 'bg-gray-50 border-b border-gray-200 p-8',
      btn: 'bg-black hover:bg-gray-800 text-white px-8 py-3 font-semibold transition',
      nav: 'bg-white shadow-sm border-b',
      heading: 'text-black',
      subtext: 'text-gray-500',
      accent: 'text-gray-700',
      formInput: 'bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400',
    },
    bold: {
      body: 'bg-black text-white font-sans',
      card: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8',
      btn: 'bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl font-bold transition shadow-[0_0_20px_rgba(255,0,255,0.3)]',
      nav: 'bg-black/90 border-b border-pink-500/20',
      heading: 'text-white',
      subtext: 'text-pink-200',
      accent: 'text-pink-400',
      formInput: 'bg-gray-900 border border-pink-500/30 text-white placeholder-pink-300/50',
    }
  }

  const s = styles[style] || styles.modern

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>html{scroll-behavior:smooth}</style>
</head>
<body class="${s.body}">
  <nav class="${s.nav} sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
      <span class="text-xl font-bold ${s.heading}">${businessName}</span>
      <div class="hidden md:flex space-x-8">
        <a href="#home" class="${s.subtext} hover:${s.heading}">Home</a>
        <a href="#services" class="${s.subtext} hover:${s.heading}">Services</a>
        <a href="#about" class="${s.subtext} hover:${s.heading}">About</a>
        <a href="#contact" class="${s.subtext} hover:${s.heading}">Contact</a>
      </div>
      <button class="md:hidden ${s.heading} text-2xl">☰</button>
    </div>
  </nav>
  <section id="home" class="max-w-7xl mx-auto px-4 py-20 text-center">
    <h1 class="text-4xl md:text-6xl font-bold ${s.heading} mb-4">${businessName}</h1>
    <p class="text-lg ${s.subtext} max-w-2xl mx-auto">${description}</p>
    <a href="#contact" class="${s.btn} inline-block mt-8 text-lg">Get Started</a>
  </section>
  <section id="services" class="max-w-7xl mx-auto px-4 py-16">
    <h2 class="text-3xl font-bold ${s.heading} text-center mb-8">Our Services</h2>
    <div class="grid md:grid-cols-3 gap-6">
      <div class="${s.card} text-center"><i class="fas fa-rocket text-3xl ${s.accent} mb-4"></i><h3 class="text-xl font-bold ${s.heading}">Service 1</h3><p class="${s.subtext}">High-quality solutions tailored to your needs.</p></div>
      <div class="${s.card} text-center"><i class="fas fa-chart-line text-3xl ${s.accent} mb-4"></i><h3 class="text-xl font-bold ${s.heading}">Service 2</h3><p class="${s.subtext}">Professional support every step of the way.</p></div>
      <div class="${s.card} text-center"><i class="fas fa-cogs text-3xl ${s.accent} mb-4"></i><h3 class="text-xl font-bold ${s.heading}">Service 3</h3><p class="${s.subtext}">Premium features, affordable price.</p></div>
    </div>
  </section>
  <section id="about" class="max-w-7xl mx-auto px-4 py-16 text-center">
    <h2 class="text-3xl font-bold ${s.heading} mb-4">About Us</h2>
    <p class="${s.subtext} max-w-2xl mx-auto">We are dedicated to providing the best experience. Our mission is to help you succeed.</p>
  </section>
  <section id="contact" class="max-w-lg mx-auto px-4 py-16">
    <h2 class="text-3xl font-bold ${s.heading} text-center mb-8">Contact Us</h2>
    <form class="space-y-4">
      <input type="text" placeholder="Name" class="w-full ${s.formInput} rounded-xl px-4 py-3 focus:outline-none" required>
      <input type="email" placeholder="Email" class="w-full ${s.formInput} rounded-xl px-4 py-3 focus:outline-none" required>
      <textarea rows="4" placeholder="Message" class="w-full ${s.formInput} rounded-xl px-4 py-3 focus:outline-none" required></textarea>
      <button type="submit" class="w-full ${s.btn}">Send Message</button>
    </form>
  </section>
  <footer class="bg-gray-900 text-gray-400 py-8 text-center text-sm">
    © ${new Date().getFullYear()} ${businessName}. All rights reserved.
  </footer>
</body>
</html>`
}