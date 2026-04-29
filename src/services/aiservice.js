export async function generateFunnel(description) {
  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: `Generate a complete marketing funnel JSON for: "${description}". 
          
Return ONLY valid JSON. No explanations. Use this exact structure:
{
  "sections": [
    {
      "type": "hero",
      "heading": "Main headline here",
      "text": "Subheadline text here",
      "buttonText": "CTA Button Text"
    },
    {
      "type": "text",
      "text": "Description of the offer or value proposition"
    }
  ]
}`,
          parameters: {
            max_new_tokens: 500,
            temperature: 0.7,
            return_full_text: false
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    let text = result[0]?.generated_text || '';
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    // Fallback
    return getFallbackFunnel(description);
  } catch (error) {
    console.error('AI error:', error);
    return getFallbackFunnel(description);
  }
}

function getFallbackFunnel(description) {
  return {
    sections: [
      {
        type: "hero",
        heading: `Welcome to ${description.split(' ').slice(0, 3).join(' ')}!`,
        text: "We provide the best solution for your needs. Join thousands of satisfied customers.",
        buttonText: "Get Started Now"
      },
      {
        type: "text",
        text: "This funnel was generated for: " + description
      }
    ]
  };
}