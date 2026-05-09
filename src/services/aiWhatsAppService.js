// src/services/aiWhatsAppService.js

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

/**
 * Generate WhatsApp template message using AI
 */
export async function generateTemplateContent(businessDescription, templateType) {
  if (!GROQ_API_KEY) {
    throw new Error('AI API key not configured');
  }

  const prompt = `You are a WhatsApp marketing expert. Create a short, effective WhatsApp message template based on the details below.

BUSINESS: ${businessDescription}
TEMPLATE TYPE: ${templateType}

TEMPLATE TYPES:
- welcome: Welcome message for new leads
- followup: Follow-up after initial contact
- promotion: Promotional offer or discount
- reminder: Appointment/event reminder
- thank_you: Thank you message after purchase/meeting

RULES:
- Keep it under 200 characters (WhatsApp friendly)
- Use {{name}} as placeholder for lead's name
- Include a clear call to action
- Be conversational and friendly
- Use emojis sparingly (1-2 max)
- Return ONLY the message text, no quotes, no explanations

MESSAGE:`;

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
        max_tokens: 300,
      }),
    });

    if (!response.ok) throw new Error('AI generation failed');

    const data = await response.json();
    return data.choices[0]?.message?.content?.trim() || 'Hi {{name}}, thanks for connecting with us! How can we help you today? 😊';
  } catch (error) {
    console.error('AI message generation error:', error);
    throw error;
  }
}

/**
 * Generate personalized WhatsApp message for a specific lead
 */
export async function generatePersonalizedMessage(leadData, purpose) {
  if (!GROQ_API_KEY) {
    throw new Error('AI API key not configured');
  }

  const prompt = `You are a WhatsApp marketing assistant. Write a personalized WhatsApp message for this lead.

LEAD INFO:
- Name: ${leadData.name || 'there'}
- Email: ${leadData.email || 'N/A'}
- Phone: ${leadData.phone || 'N/A'}
- Source: ${leadData.utm_source || 'website'}
- Tags: ${leadData.tags?.join(', ') || 'none'}
- Status: ${leadData.status || 'new'}

PURPOSE: ${purpose}

RULES:
- Use the lead's actual name (${leadData.name || 'there'})
- Keep it under 250 characters
- Be conversational and personal
- Include a clear next step or question
- 1 emoji maximum
- Return ONLY the message text

MESSAGE:`;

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
        max_tokens: 300,
      }),
    });

    if (!response.ok) throw new Error('AI generation failed');

    const data = await response.json();
    return data.choices[0]?.message?.content?.trim() || `Hi ${leadData.name}, thanks for your interest! How can we help you today?`;
  } catch (error) {
    console.error('AI personalization error:', error);
    throw error;
  }
}