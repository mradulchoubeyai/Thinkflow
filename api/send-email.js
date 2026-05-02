export default async function handler(req, res) {
  // Log everything
  console.log('=== API CALLED ===');
  console.log('Method:', req.method);
  console.log('Body:', req.body);
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { to, subject, html } = req.body;
    
    console.log('Parsed fields:', { to, subject, htmlLength: html?.length });
    
    if (!to) {
      console.log('❌ Missing "to" field');
      return res.status(400).json({ error: 'Missing "to" field' });
    }
    
    if (!subject) {
      console.log('❌ Missing "subject" field');
      return res.status(400).json({ error: 'Missing "subject" field' });
    }
    
    if (!html) {
      console.log('❌ Missing "html" field');
      return res.status(400).json({ error: 'Missing "html" field' });
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    console.log('API Key present?', !!RESEND_API_KEY);

    if (!RESEND_API_KEY) {
      return res.status(500).json({ error: 'Missing API key' });
    }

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
    console.log('Resend response:', data);

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message });
    }

    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
}