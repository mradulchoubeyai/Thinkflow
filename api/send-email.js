// api/send-email.js - Mailgun with better error handling
import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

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
    
    // Log received data for debugging
    console.log('Received request:', { to, subject, htmlLength: html?.length });

    // Validate required fields
    if (!to) {
      console.error('Missing "to" field');
      return res.status(400).json({ error: 'Missing recipient email address' });
    }
    
    if (!subject) {
      console.error('Missing "subject" field');
      return res.status(400).json({ error: 'Missing email subject' });
    }
    
    if (!html) {
      console.error('Missing "html" field');
      return res.status(400).json({ error: 'Missing email content' });
    }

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

    console.log('✅ Email sent successfully:', data.id);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('❌ Mailgun error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}