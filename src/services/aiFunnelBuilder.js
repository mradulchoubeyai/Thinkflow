// src/services/aiFunnelBuilder.js

export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  console.log('🚀 Generating premium funnel for:', description);
  console.log('🎨 Style:', style);

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY');
    return getFallbackWebsite(description, style);
  }

  const systemPrompt = buildMasterPrompt(description, style);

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
          { role: 'user', content: `BUSINESS TO BUILD A LANDING PAGE FOR: ${description}` },
        ],
        temperature: 0.65,
        max_tokens: 10000,         // Maximum length for rich, full pages
        top_p: 0.9,
        frequency_penalty: 0.1,
        presence_penalty: 0.1,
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

/**
 * Builds an ultra-detailed system prompt that forces the AI
 * to produce a unique, professional landing page for each style.
 */
function buildMasterPrompt(description, style) {
  // ──────────────────────────────────────────────
  // COMPLETE DESIGN SYSTEMS FOR EVERY STYLE
  // ──────────────────────────────────────────────
  const designSystems = {
    modern: {
      name: 'Modern Tech',
      palette: 'Dark purple/violet gradient background (from-violet-950 via-slate-900 to-purple-900). White text. Glass cards with bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl.',
      typography: 'Inter, sans-serif. Headings: bold, tracking-tight, white. Subtext: text-purple-200.',
      buttons: 'bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl px-8 py-3 transition shadow-lg hover:shadow-xl.',
      cards: 'bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center shadow-lg hover:scale-105 transition-transform duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold mb-6. Subheadline: text-xl text-purple-200 mb-10.',
      nav: 'sticky top-0 z-50 bg-black/50 backdrop-blur-lg border-b border-white/10 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold white. Links: text-purple-200 hover:text-white transition.',
      footer: 'border-t border-white/10 py-8 text-center text-purple-400 text-sm bg-black/30.',
      form: 'bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 space-y-4. Inputs: bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300. Button: bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl w-full.',
      socialProof: 'Stars: text-yellow-400. Quote: text-lg italic text-gray-200. Name: font-semibold text-white.',
      pricingCard: 'bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 text-center. Popular badge: bg-purple-600 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    elegant: {
      name: 'Elegant Luxury',
      palette: 'Soft cream/beige gradient (from-stone-100 to-amber-50). Text: gray-800. Gold accents (#C9A84C).',
      typography: 'Playfair Display for headings, Lora for body. Headings: gold (text-amber-600), serif.',
      buttons: 'bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl px-8 py-3 shadow-md transition.',
      cards: 'bg-white/80 backdrop-blur-sm border border-amber-200 rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-shadow duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-amber-900 mb-6. Subheadline: text-xl text-gray-600 mb-10.',
      nav: 'sticky top-0 z-50 bg-white/90 backdrop-blur-md shadow-sm border-b border-amber-200 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-amber-900. Links: text-gray-600 hover:text-amber-800 transition.',
      footer: 'border-t border-amber-200 py-8 text-center text-gray-500 text-sm bg-stone-50.',
      form: 'bg-white border border-amber-200 rounded-2xl p-8 space-y-4. Inputs: border border-amber-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400. Button: bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-xl w-full.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-gray-700. Name: font-semibold text-amber-900.',
      pricingCard: 'bg-white/80 backdrop-blur border border-amber-200 rounded-2xl p-8 text-center shadow-lg. Popular badge: bg-amber-600 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    bold: {
      name: 'Bold & Edgy',
      palette: 'Black background. Neon pink (#ff00ff) and purple (#9b30ff) accents. Glowing effects.',
      typography: 'Poppins, sans-serif. Headings: huge, bold, white. Subtext: text-pink-200.',
      buttons: 'bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl px-8 py-3 shadow-[0_0_20px_rgba(255,0,255,0.3)] transition hover:shadow-[0_0_30px_rgba(255,0,255,0.5)].',
      cards: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8 text-center shadow-lg hover:border-pink-500/50 transition-all duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-6xl md:text-8xl font-extrabold text-white mb-6 leading-tight. Subheadline: text-xl text-pink-200 mb-10.',
      nav: 'sticky top-0 z-50 bg-black/90 backdrop-blur border-b border-pink-500/20 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-white. Links: text-pink-200 hover:text-white transition.',
      footer: 'border-t border-pink-500/20 py-8 text-center text-pink-300/50 text-sm bg-black.',
      form: 'bg-gray-900 border border-pink-500/30 rounded-2xl p-8 space-y-4. Inputs: bg-gray-900 border border-pink-500/30 rounded-xl px-4 py-3 text-white placeholder-pink-300/50. Button: bg-pink-600 hover:bg-pink-700 text-white font-bold py-4 rounded-xl w-full shadow-[0_0_20px_rgba(255,0,255,0.3)].',
      socialProof: 'Stars: text-pink-400. Quote: text-lg italic text-gray-300. Name: font-semibold text-white.',
      pricingCard: 'bg-gray-900 border border-pink-500/30 rounded-xl p-8 text-center hover:border-pink-500/50 transition-all. Popular badge: bg-pink-600 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    minimal: {
      name: 'Clean Minimal',
      palette: 'Pure white background. Black text. Very light gray (#f9fafb) cards. Black buttons.',
      typography: 'Inter, sans-serif. Headings: black, bold. Subtext: text-gray-500.',
      buttons: 'bg-black hover:bg-gray-800 text-white font-semibold rounded-lg px-8 py-3 transition.',
      cards: 'bg-gray-50 border-b-2 border-gray-200 p-8 text-center hover:border-black transition-all duration-300.',
      hero: 'max-w-3xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-black mb-6 leading-tight. Subheadline: text-xl text-gray-500 mb-10.',
      nav: 'sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-black. Links: text-gray-500 hover:text-black transition.',
      footer: 'border-t border-gray-200 py-8 text-center text-gray-400 text-sm bg-white.',
      form: 'bg-gray-50 border border-gray-200 rounded-2xl p-8 space-y-4. Inputs: border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400. Button: bg-black hover:bg-gray-800 text-white font-bold py-4 rounded-lg w-full.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-gray-700. Name: font-semibold text-black.',
      pricingCard: 'bg-gray-50 border border-gray-200 rounded-lg p-8 text-center hover:shadow-md transition. Popular badge: bg-black text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    corporate: {
      name: 'Corporate Pro',
      palette: 'White background. Navy blue (#1e3a5f) accents. Blue CTAs. Clean, professional.',
      typography: 'Inter, sans-serif. Headings: navy, semibold. Subtext: text-slate-600.',
      buttons: 'bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg px-8 py-3 shadow-md transition.',
      cards: 'bg-white border-t-4 border-blue-700 rounded-lg shadow-md p-8 text-center hover:shadow-lg transition-shadow duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-slate-900 mb-6. Subheadline: text-xl text-slate-600 mb-10.',
      nav: 'sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-blue-900. Links: text-slate-600 hover:text-blue-700 transition.',
      footer: 'border-t border-gray-200 py-8 text-center text-slate-500 text-sm bg-slate-50.',
      form: 'bg-white border border-gray-200 rounded-lg p-8 space-y-4. Inputs: border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400. Button: bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-lg w-full.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-slate-700. Name: font-semibold text-blue-900.',
      pricingCard: 'bg-white border border-gray-200 rounded-lg p-8 text-center shadow-sm hover:shadow-md transition. Popular badge: bg-blue-700 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    restaurant: {
      name: 'Restaurant/Café',
      palette: 'Warm earthy tones: amber-50 background, brown-800 text, gold (#B8860B) accents. Appetizing.',
      typography: 'Playfair Display for headings, Merriweather for body. Headings: amber-900, serif.',
      buttons: 'bg-amber-700 hover:bg-amber-800 text-white font-semibold rounded-full px-8 py-3 shadow-md transition.',
      cards: 'bg-white/90 backdrop-blur rounded-2xl shadow-lg p-8 text-center border border-amber-200 hover:shadow-xl transition-shadow duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-amber-900 mb-6. Subheadline: text-xl text-brown-600 mb-10.',
      nav: 'sticky top-0 z-50 bg-white/95 backdrop-blur shadow-sm border-b border-amber-200 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-amber-900. Links: text-brown-600 hover:text-amber-800 transition.',
      footer: 'border-t border-amber-200 py-8 text-center text-brown-500 text-sm bg-amber-50.',
      form: 'bg-white border border-amber-200 rounded-2xl p-8 space-y-4. Inputs: border border-amber-200 rounded-xl px-4 py-3 text-brown-800 placeholder-brown-400. Button: bg-amber-700 hover:bg-amber-800 text-white font-bold py-4 rounded-full w-full.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-brown-700. Name: font-semibold text-amber-900.',
      pricingCard: 'bg-white/90 backdrop-blur border border-amber-200 rounded-2xl p-8 text-center shadow-lg. Popular badge: bg-amber-700 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    ecommerce: {
      name: 'E-Commerce',
      palette: 'White background. Orange (#FF6B35) CTAs. Green trust badges. Product grid design.',
      typography: 'Inter, sans-serif. Headings: bold, gray-900. Prices: bold, orange-500.',
      buttons: 'bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg px-8 py-3 shadow-md transition active:scale-95.',
      cards: 'bg-white border border-gray-100 rounded-xl p-6 text-center hover:shadow-lg hover:border-orange-200 transition-all duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-gray-900 mb-6. Subheadline: text-xl text-gray-600 mb-10.',
      nav: 'sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-gray-900. Links: text-gray-600 hover:text-orange-500 transition.',
      footer: 'border-t border-gray-200 py-8 text-center text-gray-500 text-sm bg-white.',
      form: 'bg-white border border-gray-200 rounded-xl p-8 space-y-4. Inputs: border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400. Button: bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-lg w-full.',
      socialProof: 'Stars: text-yellow-400. Quote: text-lg italic text-gray-700. Name: font-semibold text-gray-900.',
      pricingCard: 'bg-white border border-gray-200 rounded-xl p-8 text-center hover:shadow-md transition. Popular badge: bg-orange-500 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    creative: {
      name: 'Creative Studio',
      palette: 'White bg, cyan (#06b6d4), magenta (#d946ef), yellow (#facc15) accents. Asymmetric but aligned.',
      typography: 'Poppins, bold creative headings. Body: Inter.',
      buttons: 'bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white font-bold rounded-full px-8 py-3 shadow-lg transition transform hover:scale-105.',
      cards: 'rounded-2xl p-8 text-center border-2 bg-white transition-all duration-300 hover:shadow-xl. (Use different border colors: border-cyan-400, border-magenta-400, border-yellow-400).',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-extrabold text-gray-900 mb-6. Subheadline: text-xl text-gray-600 mb-10.',
      nav: 'sticky top-0 z-50 bg-white/90 backdrop-blur border-b-2 border-gray-100 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold bg-gradient-to-r from-cyan-500 to-magenta-500 bg-clip-text text-transparent. Links: text-gray-600 hover:text-cyan-500 transition.',
      footer: 'border-t-2 border-gray-100 py-8 text-center text-gray-500 text-sm bg-white.',
      form: 'bg-white border-2 border-gray-200 rounded-2xl p-8 space-y-4. Inputs: border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-cyan-400. Button: bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-600 hover:to-magenta-600 text-white font-bold py-4 rounded-full w-full.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-gray-700. Name: font-semibold text-gray-900.',
      pricingCard: 'bg-white border-2 border-gray-200 rounded-2xl p-8 text-center hover:border-cyan-400 transition. Popular badge: bg-gradient-to-r from-cyan-500 to-magenta-500 text-white text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    startup: {
      name: 'Tech Startup',
      palette: 'Very dark gray (#0f172a) background, neon green (#00ff41) accents, glassmorphism.',
      typography: 'Inter, sans-serif; monospace for code snippets. Headings: neon green (text-green-400).',
      buttons: 'bg-green-500 hover:bg-green-600 text-black font-bold rounded-lg px-8 py-3 shadow-[0_0_15px_rgba(0,255,65,0.3)] transition hover:shadow-[0_0_25px_rgba(0,255,65,0.5)].',
      cards: 'bg-gray-900/80 backdrop-blur-lg border border-green-500/20 rounded-xl p-8 text-center hover:border-green-500/40 transition-all duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-white mb-6. Subheadline: text-xl text-green-300/80 mb-10.',
      nav: 'sticky top-0 z-50 bg-gray-950/90 backdrop-blur border-b border-green-500/10 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-green-400. Links: text-green-300/70 hover:text-green-400 transition.',
      footer: 'border-t border-green-500/10 py-8 text-center text-green-500/50 text-sm bg-gray-950.',
      form: 'bg-gray-900/80 backdrop-blur border border-green-500/20 rounded-xl p-8 space-y-4. Inputs: bg-gray-900 border border-green-500/20 rounded-lg px-4 py-3 text-green-400 placeholder-green-500/50. Button: bg-green-500 hover:bg-green-600 text-black font-bold py-4 rounded-lg w-full shadow-[0_0_15px_rgba(0,255,65,0.3)].',
      socialProof: 'Stars: text-green-400. Quote: text-lg italic text-gray-300. Name: font-semibold text-white.',
      pricingCard: 'bg-gray-900/80 backdrop-blur border border-green-500/20 rounded-xl p-8 text-center hover:border-green-500/40 transition. Popular badge: bg-green-500 text-black text-xs px-3 py-1 rounded-full absolute -top-3 left-1/2 -translate-x-1/2.',
    },
    luxury: {
      name: 'Black & Gold',
      palette: 'Black background, gold (#D4AF37) headings and borders, serif fonts. Premium, exclusive.',
      typography: 'Cormorant Garamond for headings, Montserrat for body. Headings: gold (text-yellow-500), serif.',
      buttons: 'bg-yellow-600 hover:bg-yellow-700 text-black font-semibold rounded-none px-8 py-3 tracking-wider uppercase transition shadow-lg.',
      cards: 'border border-yellow-600/30 p-8 text-center bg-black hover:border-yellow-600/50 transition-all duration-300.',
      hero: 'max-w-4xl mx-auto text-center py-24. H1: text-5xl md:text-7xl font-bold text-yellow-500 mb-6 tracking-wide. Subheadline: text-xl text-gray-400 mb-10.',
      nav: 'sticky top-0 z-50 bg-black/95 backdrop-blur border-b border-yellow-600/20 px-6 py-4 flex justify-between items-center. Logo: text-xl font-bold text-yellow-500. Links: text-gray-400 hover:text-yellow-500 transition.',
      footer: 'border-t border-yellow-600/20 py-8 text-center text-gray-500 text-sm bg-black.',
      form: 'bg-black border border-yellow-600/30 p-8 space-y-4. Inputs: bg-black border border-yellow-600/30 rounded-none px-4 py-3 text-white placeholder-gray-600. Button: bg-yellow-600 hover:bg-yellow-700 text-black font-bold py-4 rounded-none w-full uppercase tracking-wider.',
      socialProof: 'Stars: text-yellow-500. Quote: text-lg italic text-gray-300. Name: font-semibold text-yellow-500.',
      pricingCard: 'border border-yellow-600/30 p-8 text-center bg-black hover:border-yellow-600/50 transition. Popular badge: bg-yellow-600 text-black text-xs px-3 py-1 rounded-none absolute -top-3 left-1/2 -translate-x-1/2 uppercase tracking-wider.',
    },
  };

  const ds = designSystems[style] || designSystems.modern;

  // ──────────────────────────────────────────────
  // THE MASTER PROMPT – longer, stricter, better
  // ──────────────────────────────────────────────
  return `You are the world's best conversion-focused web developer and copywriter. Build a complete, mobile-first HTML landing page that will convert visitors into leads.

BUSINESS: ${description}
STYLE: ${ds.name}
DESIGN SYSTEM (follow EXACTLY):
- Color palette: ${ds.palette}
- Typography: ${ds.typography}
- Buttons: ${ds.buttons}
- Cards: ${ds.cards}
- Navigation: ${ds.nav}
- Footer: ${ds.footer}
- Hero: ${ds.hero}
- Form: ${ds.form}
- Social proof: ${ds.socialProof}
- Pricing cards: ${ds.pricingCard}

═══════════════════════════════════
MANDATORY SECTIONS (in order, fully written, no placeholders)
═══════════════════════════════════

1. <nav> – Sticky navigation
2. <section id="hero"> – Hero with H1, subheadline, CTA
3. <section id="benefits"> – 3-4 benefit cards (emojis or Font Awesome icons)
4. <section id="services"> – 3 service cards specific to the business
5. <section id="about"> – Short "About Us" + 3 value props
6. <section id="social-proof"> – 3 testimonials with 5-star ratings and real-sounding names
7. <section id="pricing"> – 3 pricing tiers (or 3-step process)
8. <section id="lead-form"> – Form with Name, Email, Phone + thank-you script
9. <footer> – Copyright, social icons, links

CRITICAL RULES:
- Use Tailwind CSS CDN and Font Awesome CDN in <head>
- NO Lorem ipsum, NO placeholders. Every word real.
- Output ONLY the complete HTML code. No markdown. No explanations.
- The page must be at least 400 lines of HTML.
- Follow the design system EXACTLY.

Generate the HTML now.`;
}

// Fallback static website with per‑style design
function getFallbackWebsite(description, style) {
  const name = description.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '');
  const ds = {
    modern: 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white',
    elegant: 'bg-gradient-to-br from-stone-100 to-amber-50 text-gray-800 font-serif',
    bold: 'bg-black text-white',
    minimal: 'bg-white text-gray-900',
    corporate: 'bg-white text-slate-800',
    restaurant: 'bg-amber-50 text-brown-800 font-serif',
    ecommerce: 'bg-white text-gray-900',
    creative: 'bg-white text-gray-900',
    startup: 'bg-gray-950 text-green-400',
    luxury: 'bg-black text-white font-serif',
  }[style] || 'bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white';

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
<body class="${ds}">
  <nav class="sticky top-0 z-50 bg-black/50 backdrop-blur border-b border-white/10 px-6 py-4 flex justify-between items-center">
    <span class="text-xl font-bold">${name}</span>
    <a href="#lead-form" class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-semibold">Get Started</a>
  </nav>
  <section id="hero" class="max-w-4xl mx-auto text-center py-24 px-6">
    <h1 class="text-5xl md:text-7xl font-bold mb-6">${description}</h1>
    <p class="text-xl opacity-80 mb-10">We deliver exceptional results tailored to your needs.</p>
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