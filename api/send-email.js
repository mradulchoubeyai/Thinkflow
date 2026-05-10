// api/send-email.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { to, subject, html } = req.body;

  if (!to || !subject || !html) {
    return res.status(400).json({ error: 'Missing to, subject, or html' });
  }

  const apiKey = process.env.MAILJET_API_KEY;
  const secretKey = process.env.MAILJET_SECRET_KEY;

  if (!apiKey || !secretKey) {
    return res.status(500).json({ error: 'Mailjet API keys not configured' });
  }

  try {
    const response = await fetch('https://api.mailjet.com/v3.1/send', {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + Buffer.from(`${apiKey}:${secretKey}`).toString('base64'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Messages: [{
          From: { Email: 'thinkora50@gmail.com', Name: 'Thinkflow by Thinkora' },
          To: [{ Email: to, Name: to.split('@')[0] }],
          Subject: subject,
          HTMLPart: html,
        }],
      }),
    });

    const data = await response.json();
    console.log('Mailjet response:', response.status, JSON.stringify(data).substring(0, 200));

    if (response.ok) {
      return res.status(200).json({ success: true, messageId: data.Messages?.[0]?.To?.[0]?.MessageID });
    } else {
      return res.status(500).json({ error: data.ErrorMessage || data.message || 'Mailjet error' });
    }
  } catch (error) {
    console.error('Send error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}