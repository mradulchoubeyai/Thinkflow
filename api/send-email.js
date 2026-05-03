// api/send-email.js - Mailgun with environment variables
import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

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
    // 👇 ADD THESE LINES HERE 👇
    const DOMAIN = process.env.MAILGUN_DOMAIN;
    const API_KEY = process.env.MAILGUN_API_KEY;
    // 👆 ADD THESE LINES HERE 👆

    // Check if environment variables exist
    if (!DOMAIN || !API_KEY) {
      console.error('Missing MAILGUN_DOMAIN or MAILGUN_API_KEY');
      return res.status(500).json({ error: 'Email service not configured' });
    }

    const { to, subject, html } = req.body;

    const mg = mailgun.client({ username: 'api', key: API_KEY });

    const data = await mg.messages.create(DOMAIN, {
      from: `Mailgun Sandbox <postmaster@${DOMAIN}>`,
      to: [to],
      subject: subject,
      html: html,
    });

    console.log('Email sent:', data);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('Mailgun error:', error);
    return res.status(500).json({ error: error.message });
  }
}