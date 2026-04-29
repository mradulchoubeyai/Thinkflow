// src/services/aiFunnelBuilder.js
export async function generateFunnelPage(description, style = 'modern') {
  try {
    const response = await fetch('/api/generate-funnel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ description, style }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.content?.html) {
      return data.content.html;
    }
    
    throw new Error('No HTML received from API');
  } catch (error) {
    console.error('API call failed:', error);
    
    // Final fallback
    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>${description}</title>
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100">
<div class="max-w-6xl mx-auto px-4 py-24 text-center">
<h1 class="text-5xl font-bold mb-6">${description}</h1>
<p class="text-xl text-gray-600 mb-8">Your success starts here</p>
<button class="bg-gray-800 text-white px-8 py-3 rounded-lg">Get Started</button>
</div>
</body>
</html>`;
  }
}