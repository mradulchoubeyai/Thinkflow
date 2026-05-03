// api/send-email.js - Mailjet version
export default async function handler(req, res) {
  // Enable CORS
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

    const MAILJET_API_KEY = process.env.MAILJET_API_KEY;
    const MAILJET_SECRET_KEY = process.env.MAILJET_SECRET_KEY;

    if (!MAILJET_API_KEY || !MAILJET_SECRET_KEY) {
      console.error('Missing Mailjet credentials');
      return res.status(500).json({ error: 'Mailjet not configured' });
    }

    const auth = Buffer.from(`${MAILJET_API_KEY}:${MAILJET_SECRET_KEY}`).toString('base64');

    const response = await fetch('https://api.mailjet.com/v3.1/send', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Messages: [{
          From: { 
            Email: 'mradulchoubey18@gmail.com', 
            Name: 'Thinkora' 
          },
          To: [{ Email: to }],
          Subject: subject,
          HTMLPart: html,
        }]
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Mailjet error:', data);
      return res.status(response.status).json({ error: data.message || 'Email send failed' });
    }

    console.log('✅ Email sent successfully:', data.Messages[0]?.To?.[0]?.Email);
    return res.status(200).json({ success: true, id: data.Messages[0]?.MessageID });
  } catch (error) {
    console.error('Mailjet error:', error);
    return res.status(500).json({ error: error.message });
  }
}