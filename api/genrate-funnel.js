// api/generate-funnel.js
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { description, style = 'modern' } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;

  // If no API key, use template fallback
  if (!GROQ_API_KEY) {
    console.log('No GROQ_API_KEY found, using template fallback');
    const fallbackHtml = getFallbackTemplate(description, style);
    return res.status(200).json({ content: { html: fallbackHtml } });
  }

  // Style-specific prompts for better results
  const stylePrompts = {
    modern: 'sleek, modern, glassmorphism, with a tech/startup vibe',
    elegant: 'luxurious, elegant, serif fonts, gold accents, high-end feel',
    bold: 'edgy, bold, dark mode, neon accents, aggressive marketing style',
    minimal: 'clean, minimalist, lots of white space, Swiss design inspired'
  };

  const styleDescription = stylePrompts[style] || stylePrompts.modern;

  const systemPrompt = `You are an expert conversion-focused web developer and copywriter.
Create a complete, beautiful, responsive HTML/CSS landing page for a business.

Requirements:
- Use Tailwind CSS (include CDN: https://cdn.tailwindcss.com)
- Style: ${styleDescription}
- Must include these sections IN ORDER:
  1. Hero section: Headline, subheadline, CTA button
  2. Benefits section: 3 benefit cards with icons (use emojis)
  3. Testimonial section: 1 testimonial with quote and author
  4. Lead capture form: name and email fields
  5. Footer: copyright and simple links
- Mobile responsive
- Professional, conversion-focused copy
- Return ONLY the HTML code, nothing else. No markdown, no explanations.`;

  const userPrompt = `Create a landing page for a business that: ${description}`;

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
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', response.status, errorText);
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    let html = data.choices[0]?.message?.content || '';

    // Clean up markdown code blocks
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim();

    if (!html || html.length < 100) {
      throw new Error('Generated HTML too short');
    }

    return res.status(200).json({ content: { html } });
  } catch (error) {
    console.error('Groq API error:', error.message);
    // Fallback to template on error
    const fallbackHtml = getFallbackTemplate(description, style);
    return res.status(200).json({ content: { html: fallbackHtml } });
  }
}

// Fallback templates (your existing designs)
function getFallbackTemplate(description, style) {
  const businessName = description.split(' ').slice(0, 3).join(' ');
  
  const templates = {
    modern: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${businessName} | Modern</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gradient-to-br from-gray-900 to-gray-700 text-white">
<div class="max-w-6xl mx-auto px-4 py-24 text-center">
<h1 class="text-5xl md:text-7xl font-bold mb-6">${businessName}</h1>
<p class="text-xl mb-8">Experience the future of ${description}</p>
<button class="bg-white text-gray-900 px-8 py-3 rounded-lg text-lg font-semibold">Get Started</button>
</div>
</body>
</html>`,

    elegant: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${businessName} | Elegant</title>
<script src="https://cdn.tailwindcss.com"></script>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>*{font-family:'Playfair Display',serif;}</style>
</head>
<body class="bg-[#faf5f0] text-[#2c1810]">
<div class="max-w-6xl mx-auto px-4 py-24 text-center">
<h1 class="text-5xl md:text-7xl font-bold mb-6">${businessName}</h1>
<p class="text-xl mb-8 text-[#4a3525]">Discover the elegance of ${description}</p>
<button class="bg-[#2c1810] text-white px-8 py-3 rounded-full text-lg font-semibold">Explore Now</button>
</div>
</body>
</html>`,

    bold: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${businessName} | Bold</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-black text-white">
<div class="max-w-6xl mx-auto px-4 py-24 text-center">
<div class="inline-block px-4 py-1 bg-purple-600 rounded-full text-sm mb-6">LIMITED TIME</div>
<h1 class="text-6xl md:text-8xl font-black mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">${businessName}</h1>
<p class="text-xl mb-8 text-gray-300">Don't miss out on ${description}</p>
<button class="bg-purple-600 text-white px-10 py-4 rounded-lg text-lg font-bold">Claim Your Spot →</button>
</div>
</body>
</html>`,

    minimal: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${businessName} | Minimal</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white text-gray-800">
<div class="max-w-4xl mx-auto px-4 py-20 text-center">
<h1 class="text-4xl md:text-5xl font-light mb-4">${businessName}</h1>
<div class="w-20 h-px bg-gray-300 mx-auto my-8"></div>
<p class="text-lg text-gray-500 mb-8">Simple. Clean. Effective.</p>
<button class="bg-gray-800 text-white px-6 py-2 rounded-none text-sm tracking-wider">Learn More</button>
</div>
</body>
</html>`
  };

  return templates[style] || templates.modern;
}