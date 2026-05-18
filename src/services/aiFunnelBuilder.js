// src/services/aiFunnelBuilder.js

export async function generateFunnelPage(description, style = 'modern') {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  console.log('🚀 Generating premium funnel for:', description);
  console.log('🎨 Style:', style);

  if (!GROQ_API_KEY) {
    console.error('❌ Missing VITE_GROQ_API_KEY');
    return getFallbackWebsite(description, style);
  }

  const systemPrompt = buildStylePrompt(description, style);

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
        temperature: 0.75,
        max_tokens: 12000,
        top_p: 0.95,
        frequency_penalty: 0.15,
        presence_penalty: 0.15,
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

function buildStylePrompt(description, style) {
  const baseInstructions = `You are an expert web developer and copywriter. Create an extremely detailed, long-form, conversion-optimized landing page for the business described. The page MUST be at least 600 lines of HTML. Use rich, descriptive copy.`;

  const styleGuides = {
    modern: {
      voice: 'Futuristic, tech-savvy, confident. Use words like "supercharge", "next-gen", "revolutionize".',
      design: 'bg-gradient-to-br from-indigo-950 via-purple-950 to-black text-white. Glass cards, glowing borders, smooth animations. Buttons: bg-purple-600 hover:bg-purple-500 text-white rounded-xl.',
      sections: 'Add a "Tech Stack" section with icons. Use numbers/stats prominently.',
    },
    elegant: {
      voice: 'Sophisticated, refined, luxurious. Use words like "bespoke", "curated", "exquisite".',
      design: 'bg-stone-50 text-gray-800 font-serif. Gold accents (#C9A84C). Soft shadows, elegant transitions.',
      sections: 'Include a "Heritage" or "Craftsmanship" section. Use cursive-style headings.',
    },
    bold: {
      voice: 'Rebellious, energetic, loud. Use words like "dominate", "unleash", "crush it".',
      design: 'bg-black text-white font-sans. Neon pink (#ff00ff) and purple (#9b30ff) accents. Glowing elements.',
      sections: 'Add a "Why We\'re Different" with edgy statements. Use large, bold typography.',
    },
    minimal: {
      voice: 'Clean, direct, honest. Use short sentences. No fluff.',
      design: 'bg-white text-gray-900 font-sans. Thin borders, generous whitespace, black CTAs.',
      sections: 'Use a lot of negative space. Include a "Process" section with simple numbered steps.',
    },
    corporate: {
      voice: 'Professional, trustworthy, authoritative. Use words like "enterprise-grade", "compliance", "ROI".',
      design: 'bg-slate-50 text-slate-800. Navy accents. Clean, structured layout.',
      sections: 'Add "Case Studies" or "Client Results" section. Use data-driven language.',
    },
    restaurant: {
      voice: 'Warm, inviting, sensory. Describe tastes, aromas, experiences.',
      design: 'bg-amber-50 text-stone-800 font-serif. Gold and warm brown accents. Rounded cards.',
      sections: 'Add a "Menu Highlights" section with food descriptions and prices. Include opening hours.',
    },
    ecommerce: {
      voice: 'Energetic, persuasive, deal-driven. Use urgency words like "limited time", "exclusive".',
      design: 'bg-white text-gray-900 font-sans. Orange (#FF6B35) buttons. Product grid with hover effects.',
      sections: 'Add a "Featured Products" grid with images (use placeholder emoji). Include discount badges.',
    },
    creative: {
      voice: 'Playful, artistic, bold. Use unexpected phrases and colorful language.',
      design: 'bg-white text-gray-900 font-sans. Cyan, magenta, yellow accents. Asymmetric cards.',
      sections: 'Add a "Portfolio" or "Gallery" section. Use different colored borders.',
    },
    startup: {
      voice: 'Innovative, fast, disruptive. Use tech jargon, startup slang.',
      design: 'bg-gray-950 text-green-400 font-mono. Neon green accents, glass panels.',
      sections: 'Add a "Roadmap" or "Beta Access" section. Use terminal-style text.',
    },
    luxury: {
      voice: 'Exclusive, high-status, timeless. Use formal language, mention rarity.',
      design: 'bg-black text-white font-serif. Gold (#D4AF37) headings and borders. Refined spacing.',
      sections: 'Add a "Concierge" or "Bespoke Service" section. Use elegant typography.',
    },
  };

  const guide = styleGuides[style] || styleGuides.modern;

  return `${baseInstructions}

VOICE & TONE: ${guide.voice}

DESIGN SYSTEM (use these exact Tailwind classes):
${guide.design}

SPECIAL SECTIONS TO INCLUDE:
${guide.sections}

BUSINESS: ${description}

REQUIRED SECTIONS (all fully expanded with 5-10 lines of real content each):
1. Hero with headline, subheadline, CTA
2. Key benefits (3-4 cards)
3. Detailed services (3 items, each with icon, title, 3-4 line description)
4. About us with mission and 3 value propositions
5. Testimonials (3, each with 5 stars, a 3-4 line quote, and realistic Indian name and role)
6. Pricing (3 tiers, each with 5-7 features)
7. Detailed contact form with thank-you script
8. Footer with social links

CRITICAL RULES:
- Write at least 600 lines of HTML. Be extremely detailed and verbose.
- Every section must have LONG, real content. No lorem ipsum, no abbreviations.
- Make the page look completely different for each style.
- Output ONLY the raw HTML code. No markdown, no backticks, no explanations.`;
}

// Fallback website (long, real content)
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
      <div class="hidden md:flex space-x-8">
        <a href="#hero" class="text-purple-200 hover:text-white">Home</a>
        <a href="#benefits" class="text-purple-200 hover:text-white">Benefits</a>
        <a href="#services" class="text-purple-200 hover:text-white">Services</a>
        <a href="#pricing" class="text-purple-200 hover:text-white">Pricing</a>
        <a href="#contact" class="text-purple-200 hover:text-white">Contact</a>
      </div>
      <button class="md:hidden text-2xl">☰</button>
    </div>
  </nav>

  <section id="hero" class="max-w-4xl mx-auto text-center py-24 px-6">
    <h1 class="text-5xl md:text-7xl font-bold mb-6 leading-tight">${description}</h1>
    <p class="text-xl text-purple-200 mb-10 max-w-2xl mx-auto">We deliver world-class results that help your business grow faster than you ever thought possible.</p>
    <div class="flex justify-center gap-4">
      <a href="#contact" class="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold text-lg transition">Get Started</a>
      <a href="#services" class="border border-purple-400 text-purple-300 hover:bg-purple-800/50 px-8 py-3 rounded-xl font-semibold text-lg transition">Learn More</a>
    </div>
  </section>

  <section id="benefits" class="max-w-7xl mx-auto py-16 px-6">
    <h2 class="text-3xl md:text-4xl font-bold text-center mb-12">Why Choose ${name}</h2>
    <div class="grid md:grid-cols-3 gap-8">
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
        <div class="text-4xl mb-4">⚡</div>
        <h3 class="text-xl font-bold mb-2">Lightning Fast</h3>
        <p class="text-purple-200">We deliver results in record time, helping you stay ahead of the competition.</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
        <div class="text-4xl mb-4">🎯</div>
        <h3 class="text-xl font-bold mb-2">Precision Targeting</h3>
        <p class="text-purple-200">We reach exactly the right audience at the right moment with data-driven strategies.</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
        <div class="text-4xl mb-4">🔒</div>
        <h3 class="text-xl font-bold mb-2">100% Secure</h3>
        <p class="text-purple-200">Your data is protected with enterprise-grade security and encryption.</p>
      </div>
    </div>
  </section>

  <section id="services" class="max-w-7xl mx-auto py-16 px-6">
    <h2 class="text-3xl md:text-4xl font-bold text-center mb-12">Our Services</h2>
    <div class="grid md:grid-cols-3 gap-8">
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
        <i class="fas fa-rocket text-4xl text-purple-400 mb-4"></i>
        <h3 class="text-xl font-bold mb-2">Consulting</h3>
        <p class="text-purple-200">Expert guidance to transform your business processes and accelerate growth.</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
        <i class="fas fa-code text-4xl text-purple-400 mb-4"></i>
        <h3 class="text-xl font-bold mb-2">Development</h3>
        <p class="text-purple-200">Custom software solutions built with cutting-edge technology for your unique needs.</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
        <i class="fas fa-chart-line text-4xl text-purple-400 mb-4"></i>
        <h3 class="text-xl font-bold mb-2">Marketing</h3>
        <p class="text-purple-200">Data-driven campaigns that maximize ROI and bring qualified leads to your door.</p>
      </div>
    </div>
  </section>

  <section id="social-proof" class="max-w-7xl mx-auto py-16 px-6">
    <h2 class="text-3xl md:text-4xl font-bold text-center mb-12">What Our Clients Say</h2>
    <div class="grid md:grid-cols-3 gap-8">
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8">
        <div class="flex mb-4 text-yellow-400">★★★★★</div>
        <p class="text-purple-200 italic mb-4">"Working with this team was a game-changer for our business. Our revenue tripled in just 6 months!"</p>
        <p class="font-bold text-white">Priya Sharma</p>
        <p class="text-purple-400 text-sm">CEO, TechVentures</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8">
        <div class="flex mb-4 text-yellow-400">★★★★★</div>
        <p class="text-purple-200 italic mb-4">"Professional, responsive, and incredibly skilled. They delivered exactly what we needed."</p>
        <p class="font-bold text-white">Raj Patel</p>
        <p class="text-purple-400 text-sm">Founder, GrowthLab</p>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8">
        <div class="flex mb-4 text-yellow-400">★★★★★</div>
        <p class="text-purple-200 italic mb-4">"The best investment we made for our digital transformation. Highly recommended!"</p>
        <p class="font-bold text-white">Ananya Gupta</p>
        <p class="text-purple-400 text-sm">CTO, InnovateIndia</p>
      </div>
    </div>
  </section>

  <section id="pricing" class="max-w-7xl mx-auto py-16 px-6">
    <h2 class="text-3xl md:text-4xl font-bold text-center mb-12">Simple Pricing</h2>
    <div class="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
        <h3 class="text-xl font-bold mb-2">Starter</h3>
        <p class="text-4xl font-bold mb-4">₹999<span class="text-lg text-purple-400">/mo</span></p>
        <ul class="space-y-2 text-purple-200 mb-6">
          <li>✓ Basic features</li><li>✓ 5 projects</li><li>✓ Email support</li>
        </ul>
        <a href="#contact" class="block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl">Get Started</a>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-purple-500 rounded-2xl p-8 text-center relative scale-105">
        <span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs px-3 py-1 rounded-full">Most Popular</span>
        <h3 class="text-xl font-bold mb-2">Professional</h3>
        <p class="text-4xl font-bold mb-4">₹2,499<span class="text-lg text-purple-400">/mo</span></p>
        <ul class="space-y-2 text-purple-200 mb-6">
          <li>✓ All Starter features</li><li>✓ Unlimited projects</li><li>✓ Priority support</li><li>✓ Advanced analytics</li>
        </ul>
        <a href="#contact" class="block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl">Get Started</a>
      </div>
      <div class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
        <h3 class="text-xl font-bold mb-2">Enterprise</h3>
        <p class="text-4xl font-bold mb-4">Custom</p>
        <ul class="space-y-2 text-purple-200 mb-6">
          <li>✓ Everything in Pro</li><li>✓ Dedicated manager</li><li>✓ Custom integrations</li>
        </ul>
        <a href="#contact" class="block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl">Contact Us</a>
      </div>
    </div>
  </section>

  <section id="contact" class="max-w-lg mx-auto py-16 px-6">
    <h2 class="text-3xl md:text-4xl font-bold text-center mb-8">Get In Touch</h2>
    <form class="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-8 space-y-4" onsubmit="event.preventDefault();this.innerHTML='<div class=text-center><h2 class=text-2xl font-bold>✅ Thank You!</h2><p class=text-purple-200>We will contact you shortly.</p></div>';">
      <input name="name" type="text" placeholder="Your Name" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400">
      <input name="email" type="email" placeholder="Email Address" required class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400">
      <textarea name="message" rows="4" placeholder="Your Message" class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400"></textarea>
      <button type="submit" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl text-lg transition">Send Message</button>
    </form>
  </section>

  <footer class="border-t border-white/10 py-8 text-center text-purple-400 text-sm">
    <div class="flex justify-center space-x-6 mb-4">
      <a href="#" class="hover:text-white"><i class="fab fa-facebook-f"></i></a>
      <a href="#" class="hover:text-white"><i class="fab fa-twitter"></i></a>
      <a href="#" class="hover:text-white"><i class="fab fa-instagram"></i></a>
      <a href="#" class="hover:text-white"><i class="fab fa-linkedin-in"></i></a>
    </div>
    <p>© 2025 ${name}. All rights reserved.</p>
  </footer>
</body>
</html>`;
}