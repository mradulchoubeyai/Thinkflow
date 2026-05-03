// api/send-email.js - Mailgun only (NO BREVO)
import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { to, subject, html } = req.body;

    // Mailgun credentials from Vercel environment variables
    const DOMAIN = process.env.MAILGUN_DOMAIN;
    const API_KEY = process.env.MAILGUN_API_KEY;

    if (!DOMAIN || !API_KEY) {
      console.error('Missing Mailgun credentials');
      return res.status(500).json({ error: 'Mailgun not configured' });
    }

    const mg = mailgun.client({ username: 'api', key: API_KEY });

    const data = await mg.messages.create(DOMAIN, {
      from: `Thinkora <postmaster@${DOMAIN}>`,
      to: [to],
      subject: subject,
      html: html,
    });

    console.log('✅ Email sent:', data.id);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('❌ Mailgun error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}