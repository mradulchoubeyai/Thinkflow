// api/send-email.js
export default async function handler(req, res) {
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

    console.log('📧 Sending real email to:', to);
    console.log('Subject:', subject);

    const RESEND_API_KEY = process.env.RESEND_API_KEY;

    if (!RESEND_API_KEY) {
      console.error('❌ RESEND_API_KEY missing');
      return res.status(500).json({ error: 'Email service not configured' });
    }

    console.log('API Key present (first 10 chars):', RESEND_API_KEY.substring(0, 10));

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Thinkora <onboarding@resend.dev>',
        to: [to],
        subject,
        html,
      }),
    });

    const data = await response.json();

    console.log('Resend response status:', response.status);
    console.log('Resend response data:', data);

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message });
    }

    console.log('✅ Email sent! ID:', data.id);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: error.message });
  }
}