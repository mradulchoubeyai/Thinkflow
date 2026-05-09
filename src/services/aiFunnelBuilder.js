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
    console.log('📦 Groq response received, tokens used:', data.usage?.total_tokens)
    
    let html = data.choices[0]?.message?.content || ''
    
    // Clean up any markdown formatting
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()
    
    // Remove any leading/trailing text that isn't HTML
    if (!html.startsWith('<!DOCTYPE') && !html.startsWith('<html')) {
      const doctypeIndex = html.indexOf('<!DOCTYPE')
      const htmlIndex = html.indexOf('<html')
      const startIndex = doctypeIndex >= 0 ? doctypeIndex : htmlIndex
      if (startIndex >= 0) {
        html = html.substring(startIndex)
      }
    }
    
    // Validate the output
    if (!html || html.length < 500) {
      console.error('❌ Generated HTML too short:', html.length, 'chars')
      throw new Error('Generated HTML too short')
    }
    
    if (!html.includes('</html>')) {
      console.warn('⚠️ HTML may be truncated, adding closing tags')
      html += '\n</body>\n</html>'
    }
    
    console.log('✅ Website generated successfully, length:', html.length, 'chars')
    return html
    
  } catch (error) {
    console.error('❌ AI generation failed:', error.message)
    console.log('🔄 Using fallback website...')
    return getFallbackWebsite(description, style)
  }
}

function getFallbackWebsite(description, style) {
  const businessName = description
    .split(' ')
    .slice(0, 4)
    .join(' ')
    .replace(/[^a-zA-Z0-9\s]/g, '')
  
  // Extract key info from description
  const words = description.split(' ')
  const mainService = words.slice(0, 3).join(' ')
  
  const styleConfigs = {
    modern: {
      body: 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans',
      card: 'bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8',
      btn: 'bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      nav: 'bg-black/50 backdrop-blur-lg border-b border-white/10',
      accent: 'text-purple-400',
      heading: 'text-white',
      subtext: 'text-purple-200'
    },
    elegant: {
      body: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif',
      card: 'bg-white/80 backdrop-blur-sm border border-amber-200 rounded-2xl shadow-xl p-8',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition',
      nav: 'bg-white/90 backdrop-blur-md shadow-sm',
      accent: 'text-amber-600',
      heading: 'text-amber-900',
      subtext: 'text-gray-600'
    },
    minimal: {
      body: 'bg-white text-gray-900 font-sans',
      card: 'bg-gray-50 border-b border-gray-200 p-8',
      btn: 'bg-black hover:bg-gray-800 text-white px-8 py-3 font-semibold transition',
      nav: 'bg-white shadow-sm border-b',
      accent: 'text-gray-600',
      heading: 'text-black',
      subtext: 'text-gray-500'
    },
    bold: {
      body: 'bg-black text-white font-sans',
      card: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8',
      btn: 'bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl font-bold transition shadow-[0_0_20px_rgba(255,0,255,0.3)]',
      nav: 'bg-black/90 border-b border-pink-500/20',
      accent: 'text-pink-400',
      heading: 'text-white',
      subtext: 'text-pink-200'
    }
  }
  
  const cfg = styleConfigs[style] || styleConfigs.modern
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName} - ${mainService}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>html{scroll-behavior:smooth}</style>
</head>
<body class="${cfg.body}">
  
  <!-- Navigation -->
  <nav class="sticky top-0 z-50 ${cfg.nav}">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <span class="text-xl font-bold ${cfg.heading}">${businessName}</span>
        <div class="hidden md:flex items-center space-x-8 text-sm font-medium">
          <a href="#home" class="${cfg.subtext} hover:${cfg.heading} transition">Home</a>
          <a href="#services" class="${cfg.subtext} hover:${cfg.heading} transition">Services</a>
          <a href="#about" class="${cfg.subtext} hover:${cfg.heading} transition">About</a>
          <a href="#pricing" class="${cfg.subtext} hover:${cfg.heading} transition">Pricing</a>
          <a href="#contact" class="${cfg.subtext} hover:${cfg.heading} transition">Contact</a>
        </div>
        <button class="md:hidden text-2xl ${cfg.heading}"><i class="fas fa-bars"></i></button>
      </div>
    </div>
  </nav>

  <!-- Hero Section -->
  <section id="home" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
    <div class="max-w-4xl mx-auto text-center space-y-8">
      <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold ${cfg.heading} leading-tight">
        Transform Your Business with ${businessName}
      </h1>
      <p class="text-lg md:text-xl ${cfg.subtext} max-w-2xl mx-auto">
        ${description}
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <a href="#contact" class="${cfg.btn} text-lg">
          Get Started Free
        </a>
        <a href="#services" class="border ${cfg.subtext} border-current px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition text-lg">
          Learn More
        </a>
      </div>
    </div>
  </section>

  <!-- Services Section -->
  <section id="services" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="text-center mb-16">
      <h2 class="text-3xl md:text-4xl font-bold ${cfg.heading} mb-4">Our Services</h2>
      <p class="${cfg.subtext} max-w-2xl mx-auto">We offer comprehensive solutions to help your business grow and succeed in today's competitive market.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${cfg.card} text-center">
        <div class="w-16 h-16 ${cfg.btn.replace('px-8 py-3', '')} rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl">
          <i class="fas fa-rocket"></i>
        </div>
        <h3 class="text-xl font-bold ${cfg.heading} mb-3">Strategic Planning</h3>
        <p class="${cfg.subtext}">Develop winning strategies tailored to your unique business goals and market position.</p>
      </div>
      <div class="${cfg.card} text-center">
        <div class="w-16 h-16 ${cfg.btn.replace('px-8 py-3', '')} rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl">
          <i class="fas fa-chart-line"></i>
        </div>
        <h3 class="text-xl font-bold ${cfg.heading} mb-3">Growth Marketing</h3>
        <p class="${cfg.subtext}">Data-driven marketing campaigns that drive real results and maximize your ROI.</p>
      </div>
      <div class="${cfg.card} text-center">
        <div class="w-16 h-16 ${cfg.btn.replace('px-8 py-3', '')} rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl">
          <i class="fas fa-cogs"></i>
        </div>
        <h3 class="text-xl font-bold ${cfg.heading} mb-3">Process Optimization</h3>
        <p class="${cfg.subtext}">Streamline your operations with efficient systems that save time and reduce costs.</p>
      </div>
    </div>
  </section>

  <!-- About Section -->
  <section id="about" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="text-center mb-16">
      <h2 class="text-3xl md:text-4xl font-bold ${cfg.heading} mb-4">About ${businessName}</h2>
      <p class="${cfg.subtext} max-w-3xl mx-auto">We are a dedicated team of professionals committed to delivering exceptional results for our clients. Our mission is to empower businesses with the tools and strategies they need to thrive.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
      <div>
        <i class="fas fa-star text-4xl ${cfg.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Excellence</h3>
        <p class="${cfg.subtext}">We hold ourselves to the highest standards in everything we do.</p>
      </div>
      <div>
        <i class="fas fa-handshake text-4xl ${cfg.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Integrity</h3>
        <p class="${cfg.subtext}">Honest, transparent relationships with our clients and partners.</p>
      </div>
      <div>
        <i class="fas fa-lightbulb text-4xl ${cfg.accent} mb-4"></i>
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Innovation</h3>
        <p class="${cfg.subtext}">Always exploring new ways to solve problems and create value.</p>
      </div>
    </div>
  </section>

  <!-- Testimonials Section -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="text-center mb-16">
      <h2 class="text-3xl md:text-4xl font-bold ${cfg.heading} mb-4">What Our Clients Say</h2>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="${cfg.card}">
        <div class="flex mb-4">${'<i class="fas fa-star text-yellow-400"></i>'.repeat(5)}</div>
        <p class="${cfg.subtext} mb-4 italic">"${businessName} transformed our business. Their strategic approach helped us increase revenue by 200% in just six months."</p>
        <p class="font-bold ${cfg.heading}">Sarah Johnson</p>
        <p class="${cfg.subtext} text-sm">CEO, TechStart Inc.</p>
      </div>
      <div class="${cfg.card}">
        <div class="flex mb-4">${'<i class="fas fa-star text-yellow-400"></i>'.repeat(5)}</div>
        <p class="${cfg.subtext} mb-4 italic">"The team's expertise and dedication made all the difference. Highly recommended for any business looking to scale."</p>
        <p class="font-bold ${cfg.heading}">Michael Chen</p>
        <p class="${cfg.subtext} text-sm">Founder, GrowthLab</p>
      </div>
      <div class="${cfg.card}">
        <div class="flex mb-4">${'<i class="fas fa-star text-yellow-400"></i>'.repeat(5)}</div>
        <p class="${cfg.subtext} mb-4 italic">"Professional, responsive, and results-driven. The best investment we've made for our marketing strategy."</p>
        <p class="font-bold ${cfg.heading}">Emily Rodriguez</p>
        <p class="${cfg.subtext} text-sm">Marketing Director, InnovateCo</p>
      </div>
    </div>
  </section>

  <!-- Pricing Section -->
  <section id="pricing" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="text-center mb-16">
      <h2 class="text-3xl md:text-4xl font-bold ${cfg.heading} mb-4">Simple, Transparent Pricing</h2>
      <p class="${cfg.subtext} max-w-2xl mx-auto">Choose the plan that fits your needs. All plans include a 14-day free trial.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      <div class="${cfg.card} flex flex-col">
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Starter</h3>
        <p class="${cfg.subtext} mb-4">Perfect for small businesses</p>
        <p class="text-4xl font-bold ${cfg.heading} mb-6">₹999<span class="text-lg ${cfg.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1">
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Basic analytics</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> 5 projects</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Email support</li>
        </ul>
        <a href="#contact" class="${cfg.btn} text-center">Get Started</a>
      </div>
      <div class="${cfg.card} flex flex-col ring-2 ring-current ${cfg.accent} scale-105">
        <span class="text-sm font-semibold ${cfg.accent} mb-2">MOST POPULAR</span>
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Professional</h3>
        <p class="${cfg.subtext} mb-4">For growing businesses</p>
        <p class="text-4xl font-bold ${cfg.heading} mb-6">₹2,499<span class="text-lg ${cfg.subtext}">/mo</span></p>
        <ul class="space-y-3 mb-8 flex-1">
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Advanced analytics</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Unlimited projects</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Priority support</li>
        </ul>
        <a href="#contact" class="${cfg.btn} text-center">Get Started</a>
      </div>
      <div class="${cfg.card} flex flex-col">
        <h3 class="text-xl font-bold ${cfg.heading} mb-2">Enterprise</h3>
        <p class="${cfg.subtext} mb-4">For large organizations</p>
        <p class="text-4xl font-bold ${cfg.heading} mb-6">Custom</p>
        <ul class="space-y-3 mb-8 flex-1">
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Custom solutions</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> Dedicated manager</li>
          <li class="flex items-center gap-2 ${cfg.subtext}"><i class="fas fa-check ${cfg.accent}"></i> 24/7 support</li>
        </ul>
        <a href="#contact" class="${cfg.btn} text-center">Contact Us</a>
      </div>
    </div>
  </section>

  <!-- Contact Section -->
  <section id="contact" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="text-center mb-16">
      <h2 class="text-3xl md:text-4xl font-bold ${cfg.heading} mb-4">Get In Touch</h2>
      <p class="${cfg.subtext} max-w-2xl mx-auto">Ready to take your business to the next level? Contact us today for a free consultation.</p>
    </div>
    <div class="max-w-lg mx-auto">
      <form class="space-y-4">
        <input type="text" placeholder="Your Name" class="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/10 ${cfg.heading} placeholder:${cfg.subtext} focus:outline-none focus:ring-2 focus:ring-current" required>
        <input type="email" placeholder="Your Email" class="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/10 ${cfg.heading} placeholder:${cfg.subtext} focus:outline-none focus:ring-2 focus:ring-current" required>
        <textarea rows="4" placeholder="Your Message" class="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/10 ${cfg.heading} placeholder:${cfg.subtext} focus:outline-none focus:ring-2 focus:ring-current" required></textarea>
        <button type="submit" class="w-full ${cfg.btn} text-lg">Send Message</button>
      </form>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-gray-900 text-gray-400 py-12">
    <div class="max-w-7xl mx-auto px-4 text-center">
      <div class="flex justify-center space-x-6 mb-6">
        <a href="#" class="hover:text-white transition text-xl"><i class="fab fa-facebook-f"></i></a>
        <a href="#" class="hover:text-white transition text-xl"><i class="fab fa-twitter"></i></a>
        <a href="#" class="hover:text-white transition text-xl"><i class="fab fa-instagram"></i></a>
        <a href="#" class="hover:text-white transition text-xl"><i class="fab fa-linkedin-in"></i></a>
      </div>
      <p class="mb-2">&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved.</p>
      <p class="text-sm">Powered by Thinkora</p>
    </div>
  </footer>

</body>
</html>`
}