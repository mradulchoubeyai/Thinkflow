// src/services/aiFunnelBuilder.js

export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  console.log('🚀 Generating high-quality funnel for:', description);
  console.log('🎨 Style:', style);

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY');
    return getFallbackWebsite(description, style);
  }

  // ═══════════════════════════════════════════
  // SUPERCHARGED SYSTEM PROMPT
  // ═══════════════════════════════════════════
  const systemPrompt = buildSuperPrompt(description, style);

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
          // We include the user message as well to reinforce the business context
          { role: 'user', content: `BUSINESS TO BUILD A LANDING PAGE FOR: ${description}` },
        ],
        temperature: 0.7,
        max_tokens: 8192,          // Plenty of room for a full page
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

    // Clean up markdown fences
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '').trim();

    if (!html || html.length < 300) {
      throw new Error('Generated HTML too short');
    }

    // Ensure it closes properly
    if (!html.includes('</html>')) {
      html += '\n</body>\n</html>';
    }

    console.log('✅ Funnel generated, length:', html.length);
    return html;
  } catch (error) {
    console.error('❌ Generation failed:', error.message);
    return getFallbackWebsite(description, style);
  }
}

/**
 * Builds an extremely detailed system prompt that forces the AI
 * to generate a professional, conversion-optimised landing page.
 */
function buildSuperPrompt(description, style) {
  // ─── Style Systems ───────────────────────────
  const styleSystems = {
    modern: {
      palette:
        'Dark purple/violet gradient background (#1e0138 → #0b001a). Glass cards with backdrop-blur-xl, white text, purple-500 accents. Buttons: bg-purple-600 hover:bg-purple-700.',
      typography: 'Inter, sans-serif. Headings: bold, tracking-tight.',
      features: 'Cards with blur, border border-white/10, rounded-2xl.',
    },
    elegant: {
      palette:
        'Cream/beige gradient (from-stone-100 to-amber-50). Gold (#C9A84C) headings and borders. Serif fonts (Playfair Display). Soft shadows.',
      typography: 'Playfair Display for headings, Lora for body. Headings: gold text.',
      features: 'White cards with gold top border, shadow-xl, rounded-2xl.',
    },
    bold: {
      palette:
        'Black background, neon pink (#ff00ff) and purple (#9b30ff) accents. Glowing effects (shadow-[0_0_30px_#ff00ff]), dark cards with neon borders.',
      typography: 'Poppins, sans-serif. Huge, bold headings.',
      features: 'Cards bg-gray-900 border border-pink-500/30 rounded-xl.',
    },
    minimal: {
      palette:
        'Pure white background, black text, very light gray (#f9fafb) cards. Black buttons, thin borders.',
      typography: 'Inter, sans-serif. Clean, generous spacing.',
      features: 'Cards bg-gray-50, border-b border-gray-200.',
    },
    corporate: {
      palette:
        'White background, navy (#1e3a5f) accents, blue CTAs. Subtle shadows, professional look.',
      typography: 'Inter, sans-serif. Headings: navy, semibold.',
      features: 'Cards with border-t-4 border-blue-700 shadow-md.',
    },
    restaurant: {
      palette:
        'Warm earthy tones: amber-50 background, brown-800 text, gold accents. Appetising imagery.',
      typography: 'Playfair Display for headings, Merriweather for body.',
      features: 'Cards with bg-white/90 rounded-2xl shadow-lg, gold borders.',
    },
    ecommerce: {
      palette:
        'White background, orange (#FF6B35) CTAs, green trust badges. Product grids.',
      typography: 'Inter, sans-serif. Bold prices.',
      features: 'Product cards with hover:shadow-lg transition.',
    },
    creative: {
      palette:
        'White bg, cyan (#06b6d4), magenta (#d946ef), yellow (#facc15) accents. Asymmetric but aligned.',
      typography: 'Poppins, bold creative headings.',
      features: 'Cards with different coloured borders (cyan, magenta, yellow).',
    },
    startup: {
      palette:
        'Very dark gray (#0f172a) background, neon green (#00ff41) accents. Glassmorphism.',
      typography: 'Inter, monospace for code snippets.',
      features: 'Glass cards with backdrop-blur-lg, green border.',
    },
    luxury: {
      palette:
        'Black background, gold (#D4AF37) headings and borders, serif fonts. Premium feel.',
      typography: 'Cormorant Garamond for headings, Montserrat for body.',
      features: 'Cards with gold border border-yellow-600/30, very clean.',
    },
  };

  const selectedStyle = styleSystems[style] || styleSystems.modern;

  // ─── The Super Prompt ────────────────────────
  return `You are the world's best conversion-focused web developer and copywriter. Build a complete, mobile-first HTML landing page that will convert visitors into leads.

BUSINESS: ${description}
STYLE: ${style} — ${selectedStyle.palette}
TYPOGRAPHY: ${selectedStyle.typography}

═══════════════════════════════════
MANDATORY SECTIONS (in order, all fully written, no placeholders)
═══════════════════════════════════

1. <nav> – Sticky top navigation
   - Logo (use the business name, not an image)
   - Desktop: Home | Services | About | Testimonials | Contact links
   - Mobile: hamburger menu (use a simple JS toggle or details/summary)
   - CTA button: "Get Started" or "Book Now"

2. <section id="hero"> – Hero Section
   - H1 headline: concise, powerful, 8-15 words that state the main benefit
   - Subheadline: 2-3 sentences explaining what the business does and why it's the best
   - Primary CTA button with strong action verb
   - Optional: secondary link "Learn more →"
   - Visual: a subtle background gradient, maybe a decorative element (not an image)

3. <section id="benefits"> – "Why Choose Us" / Key Benefits
   - 3-4 cards in a responsive grid (1 col mobile, 3 cols desktop)
   - Each card: a large emoji or Font Awesome icon, a bold title, a 2-3 line description
   - Cards must use the style's card design exactly

4. <section id="services"> – Services / What We Offer
   - 3 service cards (or list) with clear titles and short descriptions
   - Make them specific to the business description (not generic)
   - Use icons that match the service

5. <section id="about"> – About Us / Story
   - A short paragraph about the business, its mission, and values
   - 3 value propositions (Quality, Speed, Support etc.) with small icons

6. <section id="social-proof"> – Testimonials / Social Proof
   - 3 testimonial cards with:
     - 5-star rating (★),
     - a real-sounding quote (different for each),
     - a fake but realistic person name and role (e.g., "Priya Sharma, CEO of TechVentures")
   - Use the card design from the style

7. <section id="pricing"> – Pricing (if applicable) or Process
   - 3 pricing tiers (Free, Pro, Enterprise) with features listed
   - Highlight the most popular plan with a badge
   - If pricing doesn't fit, show a 3-step process instead

8. <section id="lead-form"> – Lead Capture Form
   - Fields: Name, Email, Phone (required: name, email)
   - Submit button with strong CTA text
   - The form must have a JavaScript submit handler that prevents default, shows a thank-you message, and (in the real app) would send data. Use inline JS for this demo:
     <script>
       document.querySelector('#lead-form form').addEventListener('submit', function(e) {
         e.preventDefault();
         this.innerHTML = '<div style="text-align:center;padding:2rem;"><h2>✅ Thank You!</h2><p>We'll be in touch shortly.</p></div>';
       });
     </script>

9. <footer> – Footer
   - Business name, copyright year (2025), "All rights reserved."
   - Links to Privacy Policy and Terms (just #)
   - Social media icons (use Font Awesome brands)

10. <head> – Meta Tags
    - charset, viewport, description meta tag (write a compelling meta description)
    - Title tag: Business Name – Short Tagline
    - Include Tailwind CSS CDN and Font Awesome CDN
    - Add a <style> block with html { scroll-behavior: smooth; } and any minimal custom styles needed (e.g., the card design specifics)

═══════════════════════════════════
CRITICAL QUALITY RULES
═══════════════════════════════════
- NO placeholder text like "Lorem ipsum" or "Your text here". Every single word must be real, professional copy.
- NO generic "Service 1" names. Create concrete service names relevant to the business.
- The page must look beautiful and modern, following the style system exactly.
- Use proper heading hierarchy (h1, h2, h3).
- Ensure all images/icons are from Font Awesome or simple emojis; do NOT use external image URLs.
- Make sure the form script works and is included inside the HTML.
- The entire response must be ONLY the HTML code. No markdown, no code fences, no explanations.
- Output a minimum of 400 lines of HTML. Be thorough.

Generate the complete HTML now.`
}

// Fallback static website (if AI fails)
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
<body class="bg-gradient-to-br from-violet-950 via-slate-900 to-purple-900 text-white font-sans">
  <nav class="sticky top-0 z-50 bg-black/50 backdrop-blur border-b border-white/10">
    <div class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
      <span class="text-xl font-bold">${name}</span>
      <a href="#lead-form" class="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-semibold">Get Started</a>
    </div>
  </nav>
  <section id="hero" class="max-w-4xl mx-auto text-center py-24 px-6">
    <h1 class="text-5xl md:text-7xl font-bold mb-6">${description}</h1>
    <p class="text-xl text-purple-200 mb-10">We deliver exceptional results tailored to your needs.</p>
    <a href="#lead-form" class="bg-purple-600 hover:bg-purple-700 text-white px-10 py-4 rounded-xl text-lg font-bold">Get Started Now →</a>
  </section>
  <section id="lead-form" class="max-w-lg mx-auto py-16 px-6">
    <h2 class="text-3xl font-bold text-center mb-8">Get In Touch</h2>
    <form class="bg-white/10 backdrop-blur border border-white/10 rounded-2xl p-8 space-y-4" onsubmit="event.preventDefault();this.innerHTML='<div class=text-center><h2>✅ Thank You!</h2><p>We will contact you soon.</p></div>';">
      <input name="name" type="text" placeholder="Your Name" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300">
      <input name="email" type="email" placeholder="Email Address" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300">
      <button type="submit" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl">Submit</button>
    </form>
  </section>
  <footer class="text-center py-8 text-purple-400 text-sm border-t border-white/10">
    © 2025 ${name}. All rights reserved.
  </footer>
</body>
</html>`;
}