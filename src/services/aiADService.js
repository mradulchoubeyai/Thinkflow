// src/services/aiAdService.js

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

/**
 * Generate Facebook ad content using AI
 */
export async function generateAdContent(businessDescription, adType = 'lead_gen') {
  const prompt = `Create a Facebook ad for this business: "${businessDescription}"

Ad Type: ${adType}

Return ONLY a JSON object with:
{
  "headline": "Attention-grabbing headline (max 40 chars)",
  "primary_text": "Main ad copy (max 125 chars) - persuasive and clear",
  "description": "Additional description (max 30 chars)",
  "call_to_action": "SIGN_UP or LEARN_MORE or SHOP_NOW or CONTACT_US",
  "image_description": "What the ad image should show (for AI image generation)"
}

Make it compelling, Indian-market friendly, and focused on getting leads/signups.`;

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
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    
    // Extract JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid AI response');
  } catch (error) {
    console.error('AI Ad generation error:', error);
    throw error;
  }
}

/**
 * Generate multiple ad variations for A/B testing
 */
export async function generateAdVariations(businessDescription, count = 3) {
  const variations = [];
  for (let i = 0; i < count; i++) {
    const ad = await generateAdContent(
      `${businessDescription} (Variation ${i + 1}: ${i === 0 ? 'emotional appeal' : i === 1 ? 'offer/discount focused' : 'urgency/FOMO focused'})`
    );
    variations.push(ad);
  }
  return variations;
}