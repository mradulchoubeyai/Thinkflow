// src/services/aiFunnelBuilder.js

export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
  
  console.log('🚀 Generating complete website for:', description)
  console.log('🎨 Style:', style)
  console.log('🔑 API Key present:', !!GROQ_API_KEY)
  
  if (!GROQ_API_KEY) {
    console.error('❌ Missing GROQ_API_KEY environment variable')
    return getFallbackWebsite(description, style)
  }

  // More specific style instructions with exact CSS classes
  const stylePrompts = {
    modern: `MODERN TECH style. Use these exact Tailwind classes:
- Body: bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans
- Cards: bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8
- Buttons: bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold
- Nav: bg-black/50 backdrop-blur-lg border-b border-white/10 sticky top-0
- Headings: text-white font-bold
- Subtext: text-purple-200
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center`,

    elegant: `ELEGANT LUXURY style. Use these exact Tailwind classes:
- Body: bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif
- Cards: bg-white shadow-xl border border-amber-200 rounded-2xl p-8 text-center
- Buttons: bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold
- Nav: bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100 sticky top-0
- Headings: text-amber-900 font-bold font-serif
- Subtext: text-gray-600
- Accent: text-amber-600
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24
- All content MUST be centered with text-center or flex flex-col items-center`,

    bold: `BOLD EDGY style. Use these exact Tailwind classes:
- Body: bg-black text-white font-sans
- Cards: bg-gray-900 border border-pink-500/30 rounded-xl p-8 hover:scale-105 transition
- Buttons: bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(255,0,255,0.3)]
- Nav: bg-black/95 border-b border-pink-500/20 sticky top-0
- Headings: text-white font-extrabold text-5xl md:text-7xl
- Subtext: text-pink-200
- Accent: text-pink-400
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center`,

    minimal: `CLEAN MINIMAL style. Use these exact Tailwind classes:
- Body: bg-white text-gray-900 font-sans
- Cards: bg-gray-50 border-b-2 border-gray-200 p-8 text-center
- Buttons: bg-black hover:bg-gray-800 text-white px-8 py-3 font-semibold
- Nav: bg-white border-b border-gray-200 sticky top-0
- Headings: text-black font-bold text-3xl md:text-5xl
- Subtext: text-gray-500
- Accent: text-gray-700
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28
- Extra spacing: space-y-12 between elements, generous whitespace
- All content MUST be centered with text-center`,

    corporate: `CORPORATE PRO style. Use these exact Tailwind classes:
- Body: bg-slate-50 text-slate-800 font-sans
- Cards: bg-white shadow-md border-t-4 border-blue-700 rounded-lg p-8 text-center
- Buttons: bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold
- Nav: bg-white shadow-sm border-b sticky top-0
- Headings: text-slate-900 font-bold
- Subtext: text-slate-600
- Accent: text-blue-700
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24`,

    restaurant: `RESTAURANT style. Use these exact Tailwind classes:
- Body: bg-amber-50 text-brown-800 font-serif
- Cards: bg-white/90 backdrop-blur rounded-2xl shadow-lg p-8 text-center
- Buttons: bg-amber-700 hover:bg-amber-800 text-white px-8 py-3 rounded-full font-semibold
- Nav: bg-white/95 backdrop-blur shadow-sm sticky top-0
- Headings: text-amber-900 font-bold font-serif
- Subtext: text-brown-600
- Accent: text-amber-700
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24`,

    ecommerce: `ECOMMERCE style. Use these exact Tailwind classes:
- Body: bg-white text-gray-900 font-sans
- Cards: bg-gray-50 rounded-xl p-6 text-center border border-gray-100 hover:shadow-lg transition
- Buttons: bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-bold
- Nav: bg-white shadow-sm border-b sticky top-0
- Headings: text-gray-900 font-bold
- Subtext: text-gray-600
- Accent: text-orange-500
- Sale badges: bg-red-500 text-white
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24
- Product grids: grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`,

    creative: `CREATIVE STUDIO style. Use these exact Tailwind classes:
- Body: bg-white text-gray-900 font-sans
- Cards: rounded-2xl p-8 text-center border-2 transition-all
  (use different border colors: border-cyan-400, border-magenta-400, border-yellow-400)
- Buttons: bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white px-8 py-3 rounded-full font-bold
- Nav: bg-white/90 backdrop-blur border-b-2 border-gray-100 sticky top-0
- Headings: text-gray-900 font-extrabold
- Subtext: text-gray-600
- Accent: bg-gradient-to-r from-cyan-500 to-magenta-500 text-transparent bg-clip-text
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center`,

    startup: `TECH STARTUP style. Use these exact Tailwind classes:
- Body: bg-gray-950 text-green-400 font-sans
- Cards: bg-gray-900 border border-green-500/20 rounded-xl p-8 backdrop-blur text-center
- Buttons: bg-green-600 hover:bg-green-700 text-black px-8 py-3 rounded-lg font-bold
- Nav: bg-gray-950/95 border-b border-green-500/10 sticky top-0
- Headings: text-green-400 font-bold
- Subtext: text-green-300/70
- Accent: text-green-300
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center`,

    luxury: `BLACK & GOLD LUXURY style. Use these exact Tailwind classes:
- Body: bg-black text-white font-serif
- Cards: border border-yellow-600/30 p-8 text-center bg-black
- Buttons: bg-yellow-600 hover:bg-yellow-700 text-black px-8 py-3 font-semibold tracking-wider uppercase
- Nav: bg-black/95 border-b border-yellow-600/20 sticky top-0
- Headings: text-yellow-500 font-bold font-serif text-4xl md:text-6xl tracking-wide
- Subtext: text-gray-400
- Accent: text-yellow-500
- Gold borders: border-yellow-600/30
- All sections: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center
- All content MUST be centered with text-center`
  }

  const systemPrompt = `You are a professional web developer. Create a COMPLETE, FULLY CODED landing page website in a SINGLE HTML file.

BUSINESS: "${description}"
DESIGN INSTRUCTIONS: ${stylePrompts[style] || stylePrompts.modern}

CRITICAL RULES:
1. Output ONLY valid HTML code. Start with <!DOCTYPE html>. End with </html>.
2. NO markdown, NO backticks, NO explanations - JUST THE HTML CODE.
3. EVERY section must be FULLY written with REAL content. NO placeholder text, NO "Lorem ipsum", NO "add content here".
4. Write actual headlines, actual service descriptions, actual testimonials with fake names.
5. The website MUST have ALL these sections fully coded:
   - Sticky navigation bar with logo and menu links (Home, Services, About, Contact)
   - Hero section with big headline, subheadline, and CTA button
   - Services section with 3 cards in a grid, each with icon, title, description
   - About section with mission statement and 3 value propositions
   - Testimonials section with 3 quotes, names, and star ratings
   - Contact section with form (name, email, message fields)
   - Footer with copyright and social media icons

TECHNICAL REQUIREMENTS:
- Use Tailwind CSS CDN: <script src="https://cdn.tailwindcss.com"></script>
- Use Font Awesome CDN: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
- Add: <style>html{scroll-behavior:smooth}</style>
- Mobile responsive: Use md: breakpoints for grid columns
- ALL sections centered using: max-w-7xl mx-auto text-center
- Cards: grid grid-cols-1 md:grid-cols-3 gap-8
- NEVER use position:absolute. Use flexbox and grid only.
- Form width: max-w-lg mx-auto

IMPORTANT: Write a COMPLETE, LONG response. Every section must have extensive, detailed content. Generate at least 400 lines of HTML.

START WRITING THE HTML NOW:`

  try {
    console.log('📡 Calling Groq API...')
    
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
      console.error('❌ Groq API error:', response.status, errorText)
      throw new Error(`API error: ${response.status}`)
    }
    
    const data = await response.json()
    console.log('📦 Groq response received, tokens:', data.usage?.total_tokens)
    
    let html = data.choices[0]?.message?.content || ''
    
    // Clean up
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()
    
    // Extract HTML if wrapped in text
    if (!html.startsWith('<!DOCTYPE') && !html.startsWith('<html')) {
      const doctypeIdx = html.indexOf('<!DOCTYPE')
      const htmlIdx = html.indexOf('<html')
      const startIdx = doctypeIdx >= 0 ? doctypeIdx : htmlIdx
      if (startIdx >= 0) html = html.substring(startIdx)
    }
    
    // Validate
    if (!html || html.length < 300) {
      console.warn('⚠️ HTML too short, using fallback')
      throw new Error('Generated HTML too short')
    }
    
    if (!html.includes('</html>')) {
      html += '\n</body>\n</html>'
    }
    
    console.log('✅ Generated HTML:', html.length, 'chars')
    return html
    
  } catch (error) {
    console.error('❌ AI generation failed:', error.message)
    return getFallbackWebsite(description, style)
  }
}

function getFallbackWebsite(description, style) {
  const businessName = description.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '')
  
  // All styles with exact CSS classes - no more misalignment
  const styles = {
    modern: {
      body: 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans',
      nav: 'bg-black/50 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50',
      navText: 'text-purple-200 hover:text-white',
      card: 'bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8',
      btn: 'bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      heading: 'text-white',
      subtext: 'text-purple-200',
      accent: 'text-purple-400',
      star: 'text-yellow-400',
      formInput: 'bg-white/10 border border-white/20 text-white placeholder-purple-300',
      footer: 'bg-black/80 text-purple-300'
    },
    elegant: {
      body: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif',
      nav: 'bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100 sticky top-0 z-50',
      navText: 'text-gray-600 hover:text-amber-800',
      card: 'bg-white shadow-xl border border-amber-200 rounded-2xl p-8',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      heading: 'text-amber-900',
      subtext: 'text-gray-600',
      accent: 'text-amber-600',
      star: 'text-yellow-500',
      formInput: 'bg-white border border-amber-200 text-gray-800 placeholder-gray-400',
      footer: 'bg-stone-900 text-stone-400'
    },
    bold: {
      body: 'bg-black text-white font-sans',
      nav: 'bg-black/95 border-b border-pink-500/20 sticky top-0 z-50',
      navText: 'text-pink-200 hover:text-white',
      card: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8',
      btn: 'bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(255,0,255,0.3)] transition',
      heading: 'text-white',
      subtext: 'text-pink-200',
      accent: 'text-pink-400',
      star: 'text-pink-400',
      formInput: 'bg-gray-900 border border-pink-500/30 text-white placeholder-pink-300/50',
      footer: 'bg-black text-pink-300/50'
    },
    minimal: {
      body: 'bg-white text-gray-900 font-sans',
      nav: 'bg-white border-b border-gray-200 sticky top-0 z-50',
      navText: 'text-gray-500 hover:text-black',
      card: 'bg-gray-50 border-b-2 border-gray-200 p-8',
      btn: 'bg-black hover:bg-gray-800 text-white px-8 py-3 font-semibold transition',
      heading: 'text-black',
      subtext: 'text-gray-500',
      accent: 'text-gray-700',
      star: 'text-yellow-500',
      formInput: 'bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400',
      footer: 'bg-gray-100 text-gray-500'
    },
    corporate: {
      body: 'bg-slate-50 text-slate-800 font-sans',
      nav: 'bg-white shadow-sm border-b sticky top-0 z-50',
      navText: 'text-slate-600 hover:text-blue-700',
      card: 'bg-white shadow-md border-t-4 border-blue-700 rounded-lg p-8',
      btn: 'bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold transition',
      heading: 'text-slate-900',
      subtext: 'text-slate-600',
      accent: 'text-blue-700',
      star: 'text-yellow-500',
      formInput: 'bg-white border border-slate-300 text-slate-800 placeholder-slate-400',
      footer: 'bg-slate-900 text-slate-400'
    },
    restaurant: {
      body: 'bg-amber-50 text-stone-800 font-serif',
      nav: 'bg-white/95 backdrop-blur shadow-sm sticky top-0 z-50',
      navText: 'text-stone-600 hover:text-amber-800',
      card: 'bg-white/90 backdrop-blur rounded-2xl shadow-lg p-8',
      btn: 'bg-amber-700 hover:bg-amber-800 text-white px-8 py-3 rounded-full font-semibold transition',
      heading: 'text-amber-900',
      subtext: 'text-stone-600',
      accent: 'text-amber-700',
      star: 'text-yellow-500',
      formInput: 'bg-white border border-amber-200 text-stone-800 placeholder-stone-400',
      footer: 'bg-stone-900 text-stone-400'
    },
    ecommerce: {
      body: 'bg-white text-gray-900 font-sans',
      nav: 'bg-white shadow-sm border-b sticky top-0 z-50',
      navText: 'text-gray-600 hover:text-orange-500',
      card: 'bg-gray-50 rounded-xl p-6 border border-gray-100',
      btn: 'bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-bold transition',
      heading: 'text-gray-900',
      subtext: 'text-gray-600',
      accent: 'text-orange-500',
      star: 'text-yellow-400',
      formInput: 'bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400',
      footer: 'bg-gray-900 text-gray-400'
    },
    creative: {
      body: 'bg-white text-gray-900 font-sans',
      nav: 'bg-white/90 backdrop-blur border-b-2 border-gray-100 sticky top-0 z-50',
      navText: 'text-gray-600 hover:text-cyan-500',
      card: 'rounded-2xl p-8 border-2',
      btn: 'bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white px-8 py-3 rounded-full font-bold transition',
      heading: 'text-gray-900',
      subtext: 'text-gray-600',
      accent: 'bg-gradient-to-r from-cyan-500 to-magenta-500 text-transparent bg-clip-text',
      star: 'text-yellow-400',
      formInput: 'bg-gray-50 border-2 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-cyan-400',
      footer: 'bg-gray-900 text-gray-400'
    },
    startup: {
      body: 'bg-gray-950 text-green-400 font-sans',
      nav: 'bg-gray-950/95 border-b border-green-500/10 sticky top-0 z-50',
      navText: 'text-green-300/70 hover:text-green-400',
      card: 'bg-gray-900 border border-green-500/20 rounded-xl p-8 backdrop-blur',
      btn: 'bg-green-600 hover:bg-green-700 text-black px-8 py-3 rounded-lg font-bold transition',
      heading: 'text-green-400',
      subtext: 'text-green-300/70',
      accent: 'text-green-300',
      star: 'text-green-400',
      formInput: 'bg-gray-900 border border-green-500/20 text-green-400 placeholder-green-500/50',
      footer: 'bg-black text-green-500/50'
    },
    luxury: {
      body: 'bg-black text-white font-serif',
      nav: 'bg-black/95 border-b border-yellow-600/20 sticky top-0 z-50',
      navText: 'text-gray-400 hover:text-yellow-500',
      card: 'border border-yellow-600/30 p-8 bg-black',
      btn: 'bg-yellow-600 hover:bg-yellow-700 text-black px-8 py-3 font-semibold tracking-wider uppercase transition',
      heading: 'text-yellow-500',
      subtext: 'text-gray-400',
      accent: 'text-yellow-500',
      star: 'text-yellow-500',
      formInput: 'bg-black border border-yellow-600/30 text-white placeholder-gray-600',
      footer: 'bg-black border-t border-yellow-600/20 text-gray-500'
    }
  }
  
  const s = styles[style] || styles.modern
  
  // Creative style uses different border colors per card
  const cardBorders = ['border-cyan-400', 'border-magenta-400', 'border-yellow-400']
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>html{scroll-behavior:smooth}*{box-sizing:border-box}</style>
</head>
<body class="${s.body}">
  
  <!-- Navigation -->
  <nav class="${s.nav}">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <span class="text-xl font-bold ${s.heading}">${businessName}</span>
        <div class="hidden md:flex items-center space-x-8 text-sm font-medium">
          <a href="#home" class="${s.navText} transition">Home</a>
          <a href="#services" class="${s.navText} transition">Services</a>
          <a href="#about" class="${s.navText} transition">About</a>
          <a href="#testimonials" class="${s.navText} transition">Testimonials</a>
          <a href="#contact" class="${s.navText} transition">Contact</a>
        </div>
        <button class="md:hidden text-2xl ${s.heading}"><i class="fas fa-bars"></i></button>
      </div>
    </div>
  </nav>

  <!-- Hero -->
  <section id="home" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center">
    <div class="max-w-4xl mx-auto space-y-8">
      <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold ${s.heading} leading-tight">
        ${businessName}
      </h1>
      <p class="text-lg md:text-xl ${s.subtext} max-w-2xl mx-auto">${description}</p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <a href="#contact" class="${s.btn} text-lg">Get Started Now</a>
        <a href="#services" class="border ${s.subtext} border-current px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition text-lg">Learn More</a>
      </div>
    </div>
  </section>

  <!-- Services -->
  <section id="services" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${s.heading} mb-4">Our Services</h2>
    <p class="${s.subtext} max-w-2xl mx-auto mb-12">We provide premium ${businessName} solutions designed to help you succeed.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${s.card} ${style === 'creative' ? cardBorders[0] : ''}">
        <div class="text-4xl mb-4 ${s.accent}"><i class="fas fa-star"></i></div>
        <h3 class="text-xl font-bold ${s.heading} mb-3">Premium Service</h3>
        <p class="${s.subtext}">High-quality ${businessName} solutions tailored to your specific needs and goals.</p>
      </div>
      <div class="${s.card} ${style === 'creative' ? cardBorders[1] : ''}">
        <div class="text-4xl mb-4 ${s.accent}"><i class="fas fa-rocket"></i></div>
        <h3 class="text-xl font-bold ${s.heading} mb-3">Fast Delivery</h3>
        <p class="${s.subtext}">Quick turnaround times without compromising on quality. Results you can count on.</p>
      </div>
      <div class="${s.card} ${style === 'creative' ? cardBorders[2] : ''}">
        <div class="text-4xl mb-4 ${s.accent}"><i class="fas fa-heart"></i></div>
        <h3 class="text-xl font-bold ${s.heading} mb-3">Dedicated Support</h3>
        <p class="${s.subtext}">Our team is here for you every step of the way with personalized assistance.</p>
      </div>
    </div>
  </section>

  <!-- About -->
  <section id="about" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${s.heading} mb-4">About ${businessName}</h2>
    <p class="${s.subtext} max-w-3xl mx-auto mb-12">We are passionate about delivering exceptional ${businessName} experiences. Our mission is to provide world-class service that exceeds expectations and drives real results for our clients.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="text-center">
        <i class="fas fa-bullseye text-4xl ${s.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${s.heading} mb-2">Our Mission</h3>
        <p class="${s.subtext}">To empower businesses and individuals with top-tier ${businessName} solutions.</p>
      </div>
      <div class="text-center">
        <i class="fas fa-eye text-4xl ${s.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${s.heading} mb-2">Our Vision</h3>
        <p class="${s.subtext}">To become the leading provider of ${businessName} services worldwide.</p>
      </div>
      <div class="text-center">
        <i class="fas fa-gem text-4xl ${s.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${s.heading} mb-2">Our Values</h3>
        <p class="${s.subtext}">Integrity, excellence, and customer satisfaction drive everything we do.</p>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section id="testimonials" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${s.heading} mb-12">What Our Clients Say</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${s.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+s.star+'"></i>'.repeat(5)}</div>
        <p class="${s.subtext} mb-4 italic">"${businessName} exceeded all our expectations. Their attention to detail and professionalism is unmatched."</p>
        <p class="font-bold ${s.heading}">Priya Sharma</p>
        <p class="${s.subtext} text-sm">CEO, TechVentures</p>
      </div>
      <div class="${s.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+s.star+'"></i>'.repeat(5)}</div>
        <p class="${s.subtext} mb-4 italic">"Working with ${businessName} was the best decision we made. Highly recommended for anyone serious about quality."</p>
        <p class="font-bold ${s.heading}">Raj Patel</p>
        <p class="${s.subtext} text-sm">Founder, GrowthLabs</p>
      </div>
      <div class="${s.card}">
        <div class="flex justify-center mb-3">${'<i class="fas fa-star '+s.star+'"></i>'.repeat(5)}</div>
        <p class="${s.subtext} mb-4 italic">"Outstanding service from start to finish. The team truly understands what clients need."</p>
        <p class="font-bold ${s.heading}">Ananya Gupta</p>
        <p class="${s.subtext} text-sm">Director, Innovate India</p>
      </div>
    </div>
  </section>

  <!-- Pricing -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${s.heading} mb-4">Pricing Plans</h2>
    <p class="${s.subtext} max-w-2xl mx-auto mb-12">Choose the perfect plan for your needs. All plans include a satisfaction guarantee.</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      <div class="${s.card} flex flex-col">
        <h3 class="text-xl font-bold ${s.heading} mb-2">Starter</h3>
        <p class="${s.subtext} mb-4">For small projects</p>
        <p class="text-4xl font-bold ${s.heading} mb-6">₹999<span class="text-lg ${s.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Basic features</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> 5 projects</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Email support</li>
        </ul>
        <a href="#contact" class="${s.btn} text-center w-full">Choose Plan</a>
      </div>
      <div class="${s.card} flex flex-col ring-2 ${s.accent} scale-105">
        <span class="text-sm font-bold ${s.accent} mb-2">MOST POPULAR</span>
        <h3 class="text-xl font-bold ${s.heading} mb-2">Professional</h3>
        <p class="${s.subtext} mb-4">For growing businesses</p>
        <p class="text-4xl font-bold ${s.heading} mb-6">₹2,499<span class="text-lg ${s.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> All Starter features</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Unlimited projects</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Priority support</li>
        </ul>
        <a href="#contact" class="${s.btn} text-center w-full">Choose Plan</a>
      </div>
      <div class="${s.card} flex flex-col">
        <h3 class="text-xl font-bold ${s.heading} mb-2">Enterprise</h3>
        <p class="${s.subtext} mb-4">For large organizations</p>
        <p class="text-4xl font-bold ${s.heading} mb-6">Custom</p>
        <ul class="space-y-3 mb-8 flex-1 text-left">
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Custom solutions</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> Dedicated manager</li>
          <li class="flex items-center gap-2 ${s.subtext}"><i class="fas fa-check ${s.accent}"></i> 24/7 support</li>
        </ul>
        <a href="#contact" class="${s.btn} text-center w-full">Contact Us</a>
      </div>
    </div>
  </section>

  <!-- Contact -->
  <section id="contact" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
    <h2 class="text-3xl md:text-4xl font-bold ${s.heading} mb-4">Get In Touch</h2>
    <p class="${s.subtext} max-w-2xl mx-auto mb-8">Ready to start your journey with ${businessName}? Contact us today.</p>
    <div class="max-w-lg mx-auto">
      <form class="space-y-4">
        <input type="text" placeholder="Your Name" class="w-full px-4 py-3 rounded-xl ${s.formInput} focus:outline-none focus:ring-2" required>
        <input type="email" placeholder="Your Email" class="w-full px-4 py-3 rounded-xl ${s.formInput} focus:outline-none focus:ring-2" required>
        <textarea rows="4" placeholder="Your Message" class="w-full px-4 py-3 rounded-xl ${s.formInput} focus:outline-none focus:ring-2 resize-none" required></textarea>
        <button type="submit" class="w-full ${s.btn} text-lg">Send Message</button>
      </form>
    </div>
  </section>

  <!-- Footer -->
  <footer class="${s.footer} py-12">
    <div class="max-w-7xl mx-auto px-4 text-center">
      <div class="flex justify-center space-x-6 mb-6 text-xl">
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-facebook-f"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-twitter"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-instagram"></i></a>
        <a href="#" class="hover:opacity-75 transition"><i class="fab fa-linkedin-in"></i></a>
      </div>
      <p>&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved.</p>
      <p class="text-sm mt-1 opacity-75">Powered by Thinkora</p>
    </div>
  </footer>
</body>
</html>`
}