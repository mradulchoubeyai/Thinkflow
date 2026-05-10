// api/send-email.js
const Mailjet = require('node-mailjet');

const mailjet = new Mailjet({
  apiKey: process.env.MAILJET_API_KEY,
  apiSecret: process.env.MAILJET_SECRET_KEY,
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { to, subject, html } = req.body;

    const result = await mailjet.post('send', { version: 'v3.1' }).request({
      Messages: [{
        From: {
          Email: 'thinkora50@gmail.com',  // ✅ Verified sender
          Name: 'Thinkflow by Thinkora'
        },
        To: [{ Email: to }],
        Subject: subject,
        HTMLPart: html
      }]
    });

    console.log('✅ Email sent to:', to);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('❌ Mailjet error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}