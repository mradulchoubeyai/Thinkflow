// api/send-email.js
export default async function handler(req, res) {
  // Enable CORS for debugging
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { to, subject, html } = req.body;

    console.log('Received request:', { to, subject, htmlLength: html?.length });

    // Validate required fields
    if (!to) {
      console.error('Missing "to" field');
      return res.status(400).json({ error: 'Missing "to" field' });
    }
    if (!subject) {
      console.error('Missing "subject" field');
      return res.status(400).json({ error: 'Missing "subject" field' });
    }
    if (!html) {
      console.error('Missing "html" field');
      return res.status(400).json({ error: 'Missing "html" field' });
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY;

    if (!RESEND_API_KEY) {
      console.error('Missing RESEND_API_KEY');
      return res.status(500).json({ error: 'Email service not configured - missing API key' });
    }

    console.log('Sending email to:', to);
    console.log('Using API key:', RESEND_API_KEY.substring(0, 10) + '...');

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Thinkora <onboarding@resend.dev>',
        to: [to],  // Resend expects an array
        subject: subject,
        html: html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Resend error response:', data);
      return res.status(response.status).json({ error: data.message || 'Resend API error' });
    }

    console.log('Email sent successfully:', data.id);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: error.message });
  }
}