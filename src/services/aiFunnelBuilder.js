// src/services/aiFunnelBuilder.js
export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
  
  console.log('Generating funnel for:', description)
  console.log('API Key present:', !!GROQ_API_KEY)
  
  if (!GROQ_API_KEY) {
    console.error('Missing GROQ_API_KEY environment variable')
    return getFallbackTemplate(description, style)
  }

  const stylePrompts = {
    modern: 'sleek modern tech startup vibe with glassmorphism, clean typography, subtle shadows',
    elegant: 'luxurious elegant with serif fonts, gold accents, soft gradients',
    bold: 'edgy bold dark mode with neon pink/purple accents, dynamic layout',
    minimal: 'clean minimalist with lots of white space, simple sans-serif fonts'
  }

  const systemPrompt = `You are an expert web developer and conversion specialist. Create a complete, beautiful, responsive HTML/CSS landing page.

Business: ${description}
Design Style: ${stylePrompts[style]}

STRICT REQUIREMENTS:
- Use Tailwind CSS (include this CDN: <script src="https://cdn.tailwindcss.com"></script>)
- Mobile responsive (use proper breakpoints)
- Include ALL these sections IN ORDER:
  1. Hero section: large headline, subheadline, prominent CTA button
  2. Benefits section: 3 benefit cards with emoji icons and descriptions
  3. Testimonial section: at least one customer quote
  4. Lead capture form: name and email fields, submit button
  5. Footer: simple copyright line
- Make it conversion-focused and professional
- Use appropriate colors (gray/white scale, subtle accents)
- Return ONLY the HTML code. No markdown, no explanations, no backticks`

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
        max_tokens: 4000,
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
    
    if (!html || html.length < 100) {
      throw new Error('Generated HTML too short')
    }
    
    console.log('AI generation successful, length:', html.length)
    return html
    
  } catch (error) {
    console.error('AI generation error:', error)
    return getFallbackTemplate(description, style)
  }
}

function getFallbackTemplate(description, style) {
  const words = description.split(' ').slice(0, 4).join(' ')
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${words} | Thinkora AI</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <div class="max-w-4xl mx-auto px-4 py-20 text-center">
    <h1 class="text-4xl md:text-6xl font-bold text-gray-800 mb-6">${words}</h1>
    <p class="text-xl text-gray-600 mb-8">${description}</p>
    <button class="bg-gray-800 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition">
      Get Started
    </button>
  </div>
</body>
</html>`
}