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
    modern: 'Sleek modern tech startup vibe with glassmorphism, clean typography, subtle shadows, gradient accents (purple/blue). Use bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 for dark sections, glass cards with backdrop-blur-xl bg-white/10, rounded-2xl. All sections centered with max-w-7xl mx-auto px-6 py-20. Hero must be text-center space-y-8.',
    
    elegant: 'Luxurious elegant with serif fonts (font-serif), gold accents (#C9A84C, #B8860B), soft cream/gold gradients. Use bg-gradient-to-br from-stone-100 to-amber-50, text-gray-800, gold borders (border-amber-200). CRITICAL: All sections must use max-w-7xl mx-auto px-6 py-20. Hero must use flex flex-col items-center text-center. Cards must use grid grid-cols-1 md:grid-cols-3 gap-8 bg-white/80 rounded-2xl shadow-xl border border-amber-200 p-8. NEVER use absolute positioning. Everything centered with flex/grid.',
    
    bold: 'Edgy bold dark mode with neon pink (#ff00ff) and purple (#7000ff) accents, dynamic layout, energetic design. Use bg-black text-white, huge typography (text-6xl), neon glow effects (shadow-[0_0_30px_#ff00ff]). Hero text-center. Cards grid-cols-1 md:grid-cols-3 gap-6 bg-gray-900 border border-purple-500/30 rounded-xl p-6 hover:scale-105 transition.',
    
    minimal: 'Clean minimalist with lots of white space, simple sans-serif fonts (font-sans), Swiss design influence. Use bg-white text-gray-900, very light shadows (shadow-sm), black & white palette. CRITICAL: All sections must use max-w-7xl mx-auto px-4 py-24. Hero max-w-3xl mx-auto text-center. Cards grid-cols-1 md:grid-cols-3 gap-12 bg-gray-50 rounded-none border-b border-gray-200 p-8. Generous whitespace with space-y-16. NEVER use absolute positioning.',
    
    corporate: 'Professional blue/gray, trustworthy, clean lines. Use bg-slate-50 text-slate-800, navy blue (#1e3a5f) accents, crisp shadows. Hero flex flex-col md:flex-row items-center text-center md:text-left gap-8. Cards grid-cols-1 md:grid-cols-3 gap-8 bg-white shadow-md rounded-lg p-6 border-t-4 border-blue-700. All sections max-w-7xl mx-auto px-6 py-20.',
    
    restaurant: 'Warm inviting food-oriented design, earthy tones, elegant typography. Use bg-amber-50 text-brown-800, font-serif for headings, gold (#B8860B) accents. Hero full-viewport height text-center bg-cover bg-center. Cards grid-cols-1 md:grid-cols-3 gap-8 bg-white/90 rounded-2xl shadow-lg p-8. Menu items flex justify-between border-b border-amber-200 py-4. All sections max-w-7xl mx-auto px-6 py-20.',
    
    ecommerce: 'Bright conversion-focused design, product cards, big buttons, trust badges. Use bg-white text-gray-900, accent #FF6B35 (orange), crisp cards. Hero grid grid-cols-1 md:grid-cols-2 items-center gap-12. Product grid grid-cols-2 md:grid-cols-4 gap-6. Cards bg-gray-50 rounded-xl p-4 hover:shadow-lg transition. CTA big orange buttons. All sections max-w-7xl mx-auto px-6 py-20.',
    
    creative: 'Artistic design with bold colors (cyan, magenta, yellow), creative typography, abstract backgrounds. Use bg-white text-black, skewed sections, overlapping shapes (NO absolute positioning - use transform skew), playful borders. Hero flex flex-col items-center text-center. Cards grid-cols-1 md:grid-cols-2 gap-8 with large icons and creative borders. All sections max-w-7xl mx-auto px-6 py-20.',
    
    startup: 'Modern tech dark mode with neon green (#00ff41) and cyan accents, futuristic. Use bg-gray-950 text-green-400, glassmorphism (backdrop-blur), glowing borders. Hero text-center max-w-4xl mx-auto. Cards grid-cols-1 md:grid-cols-3 gap-8 bg-gray-900 border border-green-500/20 rounded-xl p-6 backdrop-blur. All sections max-w-7xl mx-auto px-6 py-20.',
    
    luxury: 'Black and gold exclusive design, high-end fashion/jewelry. Use bg-black text-white, gold (#C9A84C) headings, large hero with overlay, serif fonts. Hero full-screen with text-center align-middle. Cards grid-cols-1 md:grid-cols-3 gap-12 bg-gray-900 border border-gold-500/50 rounded-none p-12. Generous letter-spacing. All sections max-w-7xl mx-auto px-6 py-20.'
  }

  const systemPrompt = `You are an expert web developer. Create a COMPLETE, MULTI-PAGE website for this business:

BUSINESS: ${description}
DESIGN STYLE: ${stylePrompts[style] || stylePrompts.modern}

CRITICAL ALIGNMENT RULES - YOU MUST FOLLOW EXACTLY:
1. EVERY section MUST use: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24
2. ALL content MUST be centered using: flex flex-col items-center text-center OR grid with justify-center
3. NEVER use position: absolute, float, or fixed positioning on content elements
4. ALL cards MUST use grid: grid grid-cols-1 md:grid-cols-3 gap-8
5. Hero section MUST use: flex flex-col items-center text-center max-w-4xl mx-auto space-y-8
6. Navigation MUST use: flex justify-between items-center
7. Mobile hamburger menu required
8. ALL forms centered with max-w-lg mx-auto

REQUIREMENTS - Create a FULL WEBSITE with ALL these sections:

1. HOME SECTION (#home)
   - Hero with headline, subheadline, CTA button (centered)
   - Featured services/cards (3-4 cards in grid)
   - Testimonials (3 in grid)
   - Contact form (centered)
   - Newsletter signup (centered)

2. ABOUT SECTION (#about)
   - Company story/mission (centered text)
   - Team members (3-4 profiles in grid)
   - Stats/milestones (grid)

3. SERVICES SECTION (#services)
   - List all services with descriptions (grid cards)
   - Pricing cards (3-4 in grid, centered)
   - CTA to contact

4. BLOG SECTION (#blog)
   - 3-4 blog post previews with images (grid)
   - Read more links
   - Categories/tags

5. CONTACT SECTION (#contact)
   - Contact form (name, email, message) - centered max-w-lg
   - Business address, phone, email (centered)
   - Google Maps placeholder (centered div)
   - Social media links (centered flex)

ADDITIONAL REQUIREMENTS:
- Responsive navigation menu (mobile hamburger + desktop)
- Footer with copyright, quick links, social icons (centered)
- Mobile responsive (Tailwind breakpoints: sm, md, lg)
- Professional, conversion-focused design
- Use Tailwind CSS CDN: <script src="https://cdn.tailwindcss.com"></script>
- Include Font Awesome for icons: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">

Return ONE COMPLETE HTML FILE with ALL sections as anchor-linked sections. Use <section id=""> tags. The user should feel like they're browsing a real multi-page website.

Return ONLY the HTML code. No markdown, no explanations, no backticks.`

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
        max_tokens: 8000,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', response.status, errorText)
      throw new Error(`API error: ${response.status}`)
    }
    
    const data = await response.json()
    let html = data.choices[0]?.message?.content || ''
    
    // Clean up markdown code blocks
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim()
    
    if (!html || html.length < 500) {
      throw new Error('Generated HTML too short')
    }
    
    console.log('✅ Website generated successfully, length:', html.length)
    return html
    
  } catch (error) {
    console.error('AI generation error:', error)
    return getFallbackWebsite(description, style)
  }
}

function getFallbackWebsite(description, style) {
  const businessName = description.split(' ').slice(0, 3).join(' ')
  
  const styleClasses = {
    modern: 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white',
    elegant: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif',
    bold: 'bg-black text-white',
    minimal: 'bg-white text-gray-900 font-sans',
    corporate: 'bg-slate-50 text-slate-800',
    restaurant: 'bg-amber-50 text-brown-800 font-serif',
    ecommerce: 'bg-white text-gray-900',
    creative: 'bg-white text-black',
    startup: 'bg-gray-950 text-green-400',
    luxury: 'bg-black text-white font-serif'
  }
  
  const accentColor = {
    modern: 'bg-purple-600 hover:bg-purple-700',
    elegant: 'bg-amber-600 hover:bg-amber-700',
    bold: 'bg-pink-600 hover:bg-pink-700',
    minimal: 'bg-gray-900 hover:bg-gray-800',
    corporate: 'bg-blue-700 hover:bg-blue-800',
    restaurant: 'bg-amber-700 hover:bg-amber-800',
    ecommerce: 'bg-orange-600 hover:bg-orange-700',
    creative: 'bg-cyan-600 hover:bg-cyan-700',
    startup: 'bg-green-600 hover:bg-green-700',
    luxury: 'bg-gold-600 hover:bg-gold-700'
  }
  
  const bodyClass = styleClasses[style] || styleClasses.modern
  const btnClass = accentColor[style] || accentColor.modern
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${businessName} | Thinkora</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>
    html { scroll-behavior: smooth; }
  </style>
</head>
<body class="${bodyClass}">
  <!-- Navigation -->
  <nav class="sticky top-0 z-50 bg-white/90 backdrop-blur-md shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <span class="text-xl font-bold text-gray-800">${businessName}</span>
        <div class="hidden md:flex space-x-8">
          <a href="#home" class="text-gray-600 hover:text-gray-900 transition">Home</a>
          <a href="#about" class="text-gray-600 hover:text-gray-900 transition">About</a>
          <a href="#services" class="text-gray-600 hover:text-gray-900 transition">Services</a>
          <a href="#blog" class="text-gray-600 hover:text-gray-900 transition">Blog</a>
          <a href="#contact" class="text-gray-600 hover:text-gray-900 transition">Contact</a>
        </div>
        <button class="md:hidden text-2xl text-gray-800">
          <i class="fas fa-bars"></i>
        </button>
      </div>
    </div>
  </nav>

  <!-- Home Section -->
  <section id="home" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
      <h1 class="text-4xl md:text-6xl font-bold mb-6">Welcome to ${businessName}</h1>
      <p class="text-xl mb-8 max-w-2xl">${description}</p>
      <button class="${btnClass} text-white px-8 py-3 rounded-lg text-lg font-semibold transition transform hover:scale-105">
        Get Started
      </button>
    </div>
  </section>

  <!-- About Section -->
  <section id="about" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
      <h2 class="text-3xl font-bold mb-8">About Us</h2>
      <p class="max-w-3xl mb-12">
        We are dedicated to providing the best ${businessName} experience. Our mission is to help you succeed.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        <div class="flex flex-col items-center text-center bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-star text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Quality</h3>
          <p>Excellence in everything we do</p>
        </div>
        <div class="flex flex-col items-center text-center bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-heart text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Trust</h3>
          <p>Building lasting relationships</p>
        </div>
        <div class="flex flex-col items-center text-center bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-rocket text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Innovation</h3>
          <p>Always ahead of the curve</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Services Section -->
  <section id="services" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
      <h2 class="text-3xl font-bold mb-12">Our Services</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-cog text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Service 1</h3>
          <p>High-quality ${businessName} solutions tailored to your needs.</p>
        </div>
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-users text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Service 2</h3>
          <p>Professional support and guidance every step of the way.</p>
        </div>
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          <i class="fas fa-chart-line text-3xl mb-4"></i>
          <h3 class="font-semibold text-xl mb-2">Service 3</h3>
          <p>Affordable pricing with premium features and benefits.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Blog Section -->
  <section id="blog" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
      <h2 class="text-3xl font-bold mb-12">Latest Blog Posts</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg text-left">
          <div class="bg-gray-300 h-40 rounded-lg mb-4"></div>
          <h3 class="font-semibold text-xl mb-2">Blog Post Title 1</h3>
          <p class="mb-4">Brief preview of the blog post content...</p>
          <a href="#" class="text-blue-400 hover:underline">Read More →</a>
        </div>
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg text-left">
          <div class="bg-gray-300 h-40 rounded-lg mb-4"></div>
          <h3 class="font-semibold text-xl mb-2">Blog Post Title 2</h3>
          <p class="mb-4">Brief preview of the blog post content...</p>
          <a href="#" class="text-blue-400 hover:underline">Read More →</a>
        </div>
        <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg text-left">
          <div class="bg-gray-300 h-40 rounded-lg mb-4"></div>
          <h3 class="font-semibold text-xl mb-2">Blog Post Title 3</h3>
          <p class="mb-4">Brief preview of the blog post content...</p>
          <a href="#" class="text-blue-400 hover:underline">Read More →</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Contact Section -->
  <section id="contact" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
      <h2 class="text-3xl font-bold mb-8">Contact Us</h2>
      <form class="bg-white/10 backdrop-blur-sm rounded-xl p-8 shadow-lg w-full max-w-lg space-y-4">
        <input type="text" placeholder="Your Name" class="w-full border rounded-lg px-4 py-3 bg-white/20" required>
        <input type="email" placeholder="Your Email" class="w-full border rounded-lg px-4 py-3 bg-white/20" required>
        <textarea rows="4" placeholder="Your Message" class="w-full border rounded-lg px-4 py-3 bg-white/20" required></textarea>
        <button type="submit" class="w-full ${btnClass} text-white py-3 rounded-lg font-semibold transition transform hover:scale-105">
          Send Message
        </button>
      </form>
      <div class="flex justify-center space-x-6 mt-8">
        <a href="#" class="text-2xl hover:opacity-75 transition"><i class="fab fa-facebook"></i></a>
        <a href="#" class="text-2xl hover:opacity-75 transition"><i class="fab fa-twitter"></i></a>
        <a href="#" class="text-2xl hover:opacity-75 transition"><i class="fab fa-instagram"></i></a>
        <a href="#" class="text-2xl hover:opacity-75 transition"><i class="fab fa-linkedin"></i></a>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-gray-900 text-gray-400 py-8">
    <div class="max-w-7xl mx-auto px-4 text-center space-y-4">
      <div class="flex justify-center space-x-6">
        <a href="#" class="hover:text-white transition"><i class="fab fa-facebook-f"></i></a>
        <a href="#" class="hover:text-white transition"><i class="fab fa-twitter"></i></a>
        <a href="#" class="hover:text-white transition"><i class="fab fa-instagram"></i></a>
        <a href="#" class="hover:text-white transition"><i class="fab fa-linkedin"></i></a>
      </div>
      <p>&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved. Powered by Thinkora</p>
    </div>
  </footer>
</body>
</html>`
}