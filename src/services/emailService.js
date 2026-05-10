// src/services/emailService.js - Fully Updated

export async function sendEmail({ to, subject, html }) {
  if (!to || to === 'undefined' || typeof to !== 'string' || !to.includes('@')) {
    console.error('❌ Invalid email address:', to);
    return { success: false, error: 'Invalid email address: ' + (to || 'missing') };
  }
  if (!subject || subject === 'undefined') {
    console.error('❌ Missing subject');
    return { success: false, error: 'Missing email subject' };
  }
  if (!html || html.length < 10) {
    console.error('❌ Missing or too short HTML content');
    return { success: false, error: 'Missing email content' };
  }

  console.log('📧 Sending email to:', to, '| Subject:', subject);
  
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, html }),
    });

    const data = await response.json();
    console.log('📧 Response:', response.status, data);

    if (!response.ok) {
      return { success: false, error: data.error || `HTTP ${response.status}` };
    }
    return { success: true, data };
  } catch (error) {
    console.error('📧 Fetch error:', error.message);
    return { success: false, error: error.message };
  }
}

export function createCampaignEmail({ subject, content, recipientName, siteUrl }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #2D1B69, #5B21B6); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .header span { font-size: 12px; opacity: 0.8; }
        .content { padding: 30px; background: #ffffff; }
        .button { display: inline-block; padding: 14px 32px; background: #7C3AED; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #9CA3AF; font-size: 12px; background: #F9FAFB; }
        .footer a { color: #7C3AED; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thinkflow</h1>
          <span>by Thinkora</span>
        </div>
        <div class="content">
          <p>Hi ${recipientName || 'there'},</p>
          ${content}
          <a href="${siteUrl}" class="button">Visit Thinkflow</a>
          <p>Best regards,<br>The Thinkflow Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Thinkflow by Thinkora. All rights reserved.</p>
          <p>Sent via <a href="${siteUrl}">thinkora.com</a></p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function createTestEmail({ recipientName }) {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Test Email from Thinkflow</title>
    <style>body{font-family:Arial,sans-serif}.container{max-width:600px;margin:0 auto}.header{background:linear-gradient(135deg,#2D1B69,#5B21B6);color:white;padding:30px;text-align:center}.header h1{margin:0}.content{padding:30px}</style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1>Thinkflow</h1><span style="font-size:12px;opacity:0.8">by Thinkora</span></div>
        <div class="content"><h2>Hello ${recipientName || 'there'}!</h2><p>This is a test email from Thinkflow by Thinkora. Your email automation is working! 🎉</p><p>Best regards,<br>The Thinkflow Team</p></div>
      </div>
    </body>
    </html>
  `
}

export async function testEmailAPI() {
  console.log('🧪 Testing email API...');
  const result = await sendEmail({ to: 'test@example.com', subject: 'API Test', html: '<p>Test</p>' });
  console.log('Test result:', result);
  return result;
}