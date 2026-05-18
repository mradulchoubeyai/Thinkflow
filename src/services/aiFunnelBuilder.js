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
        temperature: 0.8,          // More creative variation
        max_tokens: 12000,          // Maximum possible output length
        top_p: 0.95,
        frequency_penalty: 0.2,     // Reduces repetition
        presence_penalty: 0.2,      // Encourages new content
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
 * Builds a style-specific prompt that forces long, unique, high-quality output.
 */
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

// Fallback website (same as before but longer)
function getFallbackWebsite(description, style) {
  const name = description.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '');
  // (Keeping the existing fallback, but I won't repeat it for brevity – it's the same as previous)
  return `<!DOCTYPE html>...`; // (Your existing fallback – keep it)
}