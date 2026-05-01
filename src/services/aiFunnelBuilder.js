export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
  
  // If no API key, show error
  if (!GROQ_API_KEY) {
    console.error('Missing GROQ_API_KEY environment variable')
    return getFallbackTemplate(description, style)
  }

  const stylePrompts = {
    modern: 'sleek, modern, glassmorphism, tech/startup vibe',
    elegant: 'luxurious, elegant, serif fonts, gold accents',
    bold: 'edgy, bold, dark mode, neon accents',
    minimal: 'clean, minimalist, white space, Swiss design'
  }

  const prompt = `Create a complete, beautiful HTML/CSS landing page for: ${description}

Style: ${stylePrompts[style]}

Requirements:
- Use Tailwind CSS (CDN: https://cdn.tailwindcss.com)
- Include: Hero section (headline, subheadline, CTA)
- Include: 3 benefit cards with emoji icons
- Include: Testimonial section
- Include: Lead capture form (name, email)
- Mobile responsive
- Professional, conversion-focused copy
- Return ONLY the HTML code, no explanations`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    })

    if (!response.ok) throw new Error(`API error: ${response.status}`)
    
    const data = await response.json()
    let html = data.choices[0]?.message?.content || ''
    html = html.replace(/```html\n?/g, '').replace(/```\n?/g, '')
    
    return html
  } catch (error) {
    console.error('AI error:', error)
    return getFallbackTemplate(description, style)
  }
}

function getFallbackTemplate(description, style) {
  const businessName = description.split(' ').slice(0, 3).join(' ')
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${businessName} | Thinkora</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white">
<div class="max-w-6xl mx-auto px-4 py-24 text-center">
<h1 class="text-5xl font-bold text-gray-800 mb-6">${businessName}</h1>
<p class="text-xl text-gray-600 mb-8">${description}</p>
<button class="bg-gray-800 text-white px-8 py-3 rounded-lg">Get Started</button>
</div>
</body>
</html>`
}