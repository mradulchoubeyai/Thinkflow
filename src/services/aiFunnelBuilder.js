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
    modern: 'sleek modern tech startup vibe with glassmorphism, clean typography, subtle shadows, gradient accents',
    elegant: 'luxurious elegant with serif fonts, gold accents, soft gradients, premium feel',
    bold: 'edgy bold dark mode with neon pink/purple accents, dynamic layout, energetic design',
    minimal: 'clean minimalist with lots of white space, simple sans-serif fonts, Swiss design influence'
  }

  const systemPrompt = `You are an expert web developer. Create a COMPLETE, MULTI-PAGE website for this business:

BUSINESS: ${description}
DESIGN STYLE: ${stylePrompts[style]}

REQUIREMENTS - Create a FULL WEBSITE with ALL these pages:

1. HOME PAGE (/)
   - Hero section with headline, subheadline, CTA button
   - Featured services/sections (3-4 cards with icons)
   - Testimonials carousel or grid
   - Contact form
   - Newsletter signup

2. ABOUT PAGE (/about)
   - Company story/mission
   - Team members (3-4 profiles)
   - Stats or milestones

3. SERVICES/PRODUCTS PAGE (/services)
   - List all services/products with descriptions
   - Pricing cards (if applicable)
   - CTA to contact

4. BLOG PAGE (/blog)
   - 3-4 sample blog post previews with images
   - Read more links
   - Categories/tags

5. CONTACT PAGE (/contact)
   - Contact form (name, email, message)
   - Business address, phone, email
   - Google Maps placeholder
   - Social media links

ADDITIONAL REQUIREMENTS:
- Responsive navigation menu (mobile hamburger + desktop)
- Footer with copyright, quick links, social icons
- Mobile responsive (Tailwind breakpoints)
- Professional, conversion-focused design
- Use Tailwind CSS CDN: <script src="https://cdn.tailwindcss.com"></script>
- Include Font Awesome for icons: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">

Return ONE COMPLETE HTML FILE with ALL pages. Use anchor links (#home, #about, #services, #blog, #contact) or separate <section> tags for each page. The user should feel like they're browsing a real multi-page website.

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
        temperature: 0.8,
        max_tokens: 8000, // Increased for multi-page content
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
<body class="bg-gray-50">
  <!-- Navigation -->
  <nav class="bg-white shadow-md sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <div class="text-xl font-bold text-gray-800">${businessName}</div>
        <div class="hidden md:flex space-x-8">
          <a href="#home" class="text-gray-600 hover:text-gray-900">Home</a>
          <a href="#about" class="text-gray-600 hover:text-gray-900">About</a>
          <a href="#services" class="text-gray-600 hover:text-gray-900">Services</a>
          <a href="#contact" class="text-gray-600 hover:text-gray-900">Contact</a>
        </div>
        <button class="md:hidden">☰</button>
      </div>
    </div>
  </nav>

  <!-- Home Section -->
  <section id="home" class="max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
    <h1 class="text-4xl md:text-6xl font-bold text-gray-800 mb-6">Welcome to ${businessName}</h1>
    <p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">${description}</p>
    <button class="bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition">
      Get Started
    </button>
  </section>

  <!-- About Section -->
  <section id="about" class="bg-white py-16">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="text-3xl font-bold text-center mb-8">About Us</h2>
      <p class="text-gray-600 text-center max-w-3xl mx-auto mb-8">
        We are dedicated to providing the best ${businessName} experience. Our mission is to help you succeed.
      </p>
      <div class="grid md:grid-cols-3 gap-8 mt-12">
        <div class="text-center"><i class="fas fa-star text-3xl text-gray-800 mb-4"></i><h3 class="font-semibold">Quality</h3></div>
        <div class="text-center"><i class="fas fa-heart text-3xl text-gray-800 mb-4"></i><h3 class="font-semibold">Trust</h3></div>
        <div class="text-center"><i class="fas fa-rocket text-3xl text-gray-800 mb-4"></i><h3 class="font-semibold">Innovation</h3></div>
      </div>
    </div>
  </section>

  <!-- Services Section -->
  <section id="services" class="py-16">
    <div class="max-w-7xl mx-auto px-4">
      <h2 class="text-3xl font-bold text-center mb-12">Our Services</h2>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white p-6 rounded-xl shadow-sm"><h3 class="font-semibold text-xl mb-2">Service 1</h3><p class="text-gray-600">High-quality ${businessName} solutions tailored to your needs.</p></div>
        <div class="bg-white p-6 rounded-xl shadow-sm"><h3 class="font-semibold text-xl mb-2">Service 2</h3><p class="text-gray-600">Professional support and guidance every step of the way.</p></div>
        <div class="bg-white p-6 rounded-xl shadow-sm"><h3 class="font-semibold text-xl mb-2">Service 3</h3><p class="text-gray-600">Affordable pricing with premium features and benefits.</p></div>
      </div>
    </div>
  </section>

  <!-- Contact Section -->
  <section id="contact" class="bg-gray-100 py-16">
    <div class="max-w-3xl mx-auto px-4">
      <h2 class="text-3xl font-bold text-center mb-8">Contact Us</h2>
      <form class="bg-white p-8 rounded-xl shadow-sm">
        <input type="text" placeholder="Your Name" class="w-full border rounded-lg px-4 py-2 mb-4" required>
        <input type="email" placeholder="Your Email" class="w-full border rounded-lg px-4 py-2 mb-4" required>
        <textarea placeholder="Your Message" rows="4" class="w-full border rounded-lg px-4 py-2 mb-4" required></textarea>
        <button type="submit" class="w-full bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-700">Send Message</button>
      </form>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-gray-900 text-gray-400 py-8">
    <div class="max-w-7xl mx-auto px-4 text-center">
      <p>&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved. Powered by Thinkora</p>
    </div>
  </footer>
</body>
</html>`
}