// api/send-email.js
const Mailjet = require('node-mailjet');

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Check if API keys exist
  if (!process.env.MAILJET_API_KEY || !process.env.MAILJET_SECRET_KEY) {
    console.error('❌ Missing Mailjet API keys');
    return res.status(500).json({ error: 'Email service not configured. Missing API keys.' });
  }

  try {
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      return res.status(400).json({ error: 'Missing to, subject, or html' });
    }

    const mailjet = new Mailjet({
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_SECRET_KEY,
    });

    const result = await mailjet.post('send', { version: 'v3.1' }).request({
      Messages: [{
        From: {
          Email: 'thinkora50@gmail.com',
          Name: 'Thinkflow by Thinkora'
        },
        To: [{ Email: to }],
        Subject: subject,
        HTMLPart: html
      }]
    });

    console.log('✅ Email sent to:', to);
    return res.status(200).json({ success: true, messageId: result.body.Messages[0].To[0].MessageID });

  } catch (error) {
    console.error('❌ Mailjet error:', error.statusCode, error.message);
    
    // Return proper JSON even on error
    return res.status(500).json({ 
      error: error.message || 'Failed to send email',
      statusCode: error.statusCode 
    });
  }
}