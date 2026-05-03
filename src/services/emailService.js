// src/services/emailService.js
export async function sendEmail({ to, subject, html }) {
  // Validate email before sending
  if (!to || to === 'undefined' || !to.includes('@')) {
    console.error('❌ Invalid email address:', to);
    return { success: false, error: 'Invalid email address' };
  }

  console.log('📧 Sending email to:', to);
  
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, html }),
    });

    const data = await response.json();
    console.log('📧 Response:', response.status, data);

    if (!response.ok) {
      return { success: false, error: data.error || 'Unknown error' };
    }

    return { success: true, data };
  } catch (error) {
    console.error('📧 Fetch error:', error);
    return { success: false, error: error.message };
  }
}

// ... rest of your template functions (keep as is)