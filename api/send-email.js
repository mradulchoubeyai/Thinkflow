// api/send-email.js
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
    
    // Just log the email (no actual sending)
    console.log('========================================');
    console.log('📧 EMAIL WOULD BE SENT (MOCK MODE)');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('HTML length:', html?.length);
    console.log('========================================');
    
    // Simulate success
    return res.status(200).json({ 
      success: true, 
      id: 'mock_' + Date.now(),
      message: 'Mock email - real sending not configured yet'
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
}