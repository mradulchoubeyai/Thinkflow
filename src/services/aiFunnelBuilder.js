// src/services/aiFunnelBuilder.js

export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  console.log('🚀 Generating premium funnel for:', description);
  console.log('🎨 Style:', style);

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY');
    return getFallbackWebsite(description, style);
  }

  const systemPrompt = buildDetailedStylePrompt(description, style);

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
        ],
        temperature: 0.8,
        max_tokens: 12000,          // massive output allowed
        top_p: 0.95,
        frequency_penalty: 0.3,
        presence_penalty: 0.3,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('❌ Groq API error:', response.status, errText);
      throw new Error(`Groq API ${response.status}`);
    }

    const data = await response.json();
    let html = data.choices[0]?.message?.content || '';

    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim();

    if (!html || html.length < 300) {
      throw new Error('Generated HTML too short');
    }

    if (!html.includes('</html>')) {
      html += '\n</body>\n</html>';
    }

    console.log('✅ Premium funnel generated, length:', html.length);
    return html;
  } catch (error) {
    console.error('❌ Generation failed:', error.message);
    return getFallbackWebsite(description, style);
  }
}

function buildDetailedStylePrompt(description, style) {
  // Each style has a complete, non-overlapping visual specification
  const styles = {
    modern: {
      name: 'Modern Tech',
      palette: 'bg-gradient-to-br from-indigo-950 via-purple-950 to-black text-white',
      font: 'font-sans (Inter), headings font-bold tracking-tight',
      card: 'bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 shadow-lg',
      button: 'bg-purple-600 hover:bg-purple-500 text-white font-semibold px-8 py-3 rounded-xl transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Include a "Tech Stack" section with 5-6 tech icons (Font Awesome).',
      voice: 'Futuristic, innovative, energetic.',
    },
    elegant: {
      name: 'Elegant Luxury',
      palette: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800',
      font: 'font-serif (Playfair Display for headings), gold headings text-amber-600',
      card: 'bg-white/80 backdrop-blur-sm border border-amber-200 rounded-2xl shadow-xl p-8',
      button: 'bg-amber-600 hover:bg-amber-500 text-white font-semibold px-8 py-3 rounded-xl transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Include a "Craftsmanship" section with 3 values.',
      voice: 'Sophisticated, refined, luxurious.',
    },
    bold: {
      name: 'Bold & Edgy',
      palette: 'bg-black text-white',
      font: 'font-sans (Poppins), headings font-extrabold',
      card: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8 shadow-[0_0_20px_rgba(255,0,255,0.3)]',
      button: 'bg-pink-600 hover:bg-pink-500 text-white font-bold px-8 py-3 rounded-xl shadow-[0_0_20px_rgba(255,0,255,0.3)] transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Why We\'re Different" section with bold, provocative statements.',
      voice: 'Rebellious, loud, unapologetic.',
    },
    minimal: {
      name: 'Clean Minimal',
      palette: 'bg-white text-gray-900',
      font: 'font-sans (Inter), headings font-light tracking-wide',
      card: 'bg-gray-50 border-b-2 border-gray-200 p-8',
      button: 'bg-black hover:bg-gray-800 text-white font-semibold px-8 py-3 rounded-lg transition',
      hero: 'text-center max-w-3xl mx-auto py-24',
      extra: 'Include a "Process" section with 4 simple numbered steps.',
      voice: 'Simple, direct, honest.',
    },
    corporate: {
      name: 'Corporate Pro',
      palette: 'bg-slate-50 text-slate-800',
      font: 'font-sans (Inter), headings font-semibold text-blue-900',
      card: 'bg-white border-t-4 border-blue-700 rounded-lg shadow-md p-8',
      button: 'bg-blue-700 hover:bg-blue-800 text-white font-semibold px-8 py-3 rounded-lg transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Client Results" section with 3 data points.',
      voice: 'Professional, trustworthy, data-driven.',
    },
    restaurant: {
      name: 'Restaurant/Café',
      palette: 'bg-amber-50 text-stone-800',
      font: 'font-serif (Playfair Display for headings), body font-serif',
      card: 'bg-white/90 backdrop-blur rounded-2xl shadow-lg border border-amber-200 p-8',
      button: 'bg-amber-700 hover:bg-amber-600 text-white font-semibold px-8 py-3 rounded-full transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Menu Highlights" section with 3 dishes (name, description, price). Include opening hours.',
      voice: 'Warm, inviting, sensory.',
    },
    ecommerce: {
      name: 'E-Commerce',
      palette: 'bg-white text-gray-900',
      font: 'font-sans (Inter), headings font-bold',
      card: 'bg-white border border-gray-100 rounded-xl p-6 hover:shadow-lg hover:border-orange-200 transition',
      button: 'bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-lg transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Featured Products" grid with 4 placeholder product cards (use emoji images).',
      voice: 'Energetic, deal-driven, urgent.',
    },
    creative: {
      name: 'Creative Studio',
      palette: 'bg-white text-gray-900',
      font: 'font-sans (Poppins), headings font-extrabold',
      card: 'rounded-2xl p-8 border-2 bg-white (use different border colors: cyan-400, magenta-400, yellow-400)',
      button: 'bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white font-bold px-8 py-3 rounded-full transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Portfolio Gallery" with 6 colored placeholder boxes.',
      voice: 'Playful, artistic, colorful.',
    },
    startup: {
      name: 'Tech Startup',
      palette: 'bg-gray-950 text-green-400',
      font: 'font-mono for code, font-sans (Inter) for body. Headings: text-green-400 font-bold',
      card: 'bg-gray-900/80 backdrop-blur-lg border border-green-500/20 rounded-xl p-8',
      button: 'bg-green-500 hover:bg-green-600 text-black font-bold px-8 py-3 rounded-lg shadow-[0_0_15px_rgba(0,255,65,0.3)] transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Roadmap" section with 3 milestones (use green checkmarks).',
      voice: 'Innovative, fast, disruptive.',
    },
    luxury: {
      name: 'Black & Gold',
      palette: 'bg-black text-white',
      font: 'font-serif (Cormorant Garamond for headings), body font-serif',
      card: 'border border-yellow-600/30 p-8 bg-black',
      button: 'bg-yellow-600 hover:bg-yellow-500 text-black font-semibold px-8 py-3 rounded-none uppercase tracking-wider transition',
      hero: 'text-center max-w-4xl mx-auto py-24',
      extra: 'Add a "Bespoke Service" section with 3 exclusive offerings.',
      voice: 'Exclusive, high-status, timeless.',
    },
  };

  const s = styles[style] || styles.modern;

  return `You are the world's best web developer. Create a complete, mobile-first HTML landing page for the business described below.

BUSINESS: ${description}

STYLE: ${s.name}
COLOR PALETTE: ${s.palette}
TYPOGRAPHY: ${s.font}
CARD DESIGN: ${s.card}
BUTTON DESIGN: ${s.button}
HERO LAYOUT: ${s.hero}
EXTRA UNIQUE SECTION: ${s.extra}
BRAND VOICE: ${s.voice}

═══════════════════════════════════
MANDATORY SECTIONS (all must be fully written with real content – NO placeholders):
1. Navigation bar (sticky, responsive)
2. Hero section (H1, subheadline, CTA)
3. Key benefits (3-4 cards)
4. Detailed services (3 items)
5. About us (mission + 3 values)
6. Testimonials (3, with 5-star ratings, realistic names)
7. Pricing (3 tiers, each with 5-7 features)
8. Detailed contact form (Name, Email, Phone) with JavaScript thank-you script
9. Footer with social icons

CRITICAL RULES:
- Write at LEAST 800 lines of HTML. Be extremely verbose.
- Use Tailwind CSS CDN and Font Awesome CDN in <head>.
- Follow the design system EXACTLY. Every class must match the specified style.
- The extra unique section must be included and fully fleshed out.
- Output ONLY the raw HTML code. No markdown, no backticks, no explanations.`;
}

function getFallbackWebsite(description, style) {
  const name = description.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  <style>html{scroll-behavior:smooth}</style>
</head>
<body class="bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white">
  <nav class="sticky top-0 z-50 bg-black/50 backdrop-blur border-b border-white/10 px-6 py-4 flex justify-between items-center">
    <span class="text-xl font-bold">${name}</span>
    <a href="#lead-form" class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-semibold">Get Started</a>
  </nav>
  <section id="hero" class="max-w-4xl mx-auto text-center py-24 px-6">
    <h1 class="text-5xl md:text-7xl font-bold mb-6">${description}</h1>
    <p class="text-xl text-purple-200 mb-10">We deliver exceptional results tailored to your needs.</p>
    <a href="#lead-form" class="inline-block bg-purple-600 hover:bg-purple-700 text-white px-10 py-4 rounded-xl text-lg font-bold">Get Started Now →</a>
  </section>
  <section id="lead-form" class="max-w-lg mx-auto py-16 px-6">
    <h2 class="text-3xl font-bold text-center mb-8">Get In Touch</h2>
    <form class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 space-y-4" onsubmit="event.preventDefault();this.innerHTML='<div class=text-center><h2>✅ Thank You!</h2><p>We will contact you soon.</p></div>';">
      <input name="name" type="text" placeholder="Your Name" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-300">
      <input name="email" type="email" placeholder="Email Address" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-300">
      <button type="submit" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl">Submit</button>
    </form>
  </section>
  <footer class="text-center py-8 opacity-50 text-sm border-t border-white/10">
    © 2025 ${name}. All rights reserved.
  </footer>
</body>
</html>`;
}