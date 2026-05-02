// src/services/emailService.js

export async function sendEmail({ to, subject, html }) {
  console.log('📧 Sending email request:', { to, subject, htmlLength: html?.length });
  
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, html }),
    });

    const data = await response.json();
    console.log('📧 Response status:', response.status);
    console.log('📧 Response data:', data);

    if (!response.ok) {
      return { success: false, error: data.error || 'Unknown error' };
    }

    // Show alert about mock mode (optional)
    if (data.message?.includes('Mock')) {
      console.warn('⚠️ Email is in mock mode - real emails not configured');
    }

    return { success: true, data };
  } catch (error) {
    console.error('📧 Fetch error:', error);
    return { success: false, error: error.message };
  }
}

// Template for campaign emails
export function createCampaignEmail({ subject, content, recipientName, siteUrl }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1f2937; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background: #f9fafb; }
        .button { 
          display: inline-block; 
          padding: 12px 24px; 
          background: #1f2937; 
          color: white; 
          text-decoration: none; 
          border-radius: 6px;
          margin: 20px 0;
        }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thinkora</h1>
        </div>
        <div class="content">
          <p>Hi ${recipientName || 'there'},</p>
          ${content}
          <a href="${siteUrl}" class="button">Visit Thinkora</a>
          <p>Best regards,<br>The Thinkora Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Thinkora. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

// Quick test email template
export function createTestEmail({ recipientName }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Test Email from Thinkora</title>
      <style>
        body { font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1f2937; color: white; padding: 20px; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thinkora</h1>
        </div>
        <h2>Hello ${recipientName || 'there'}!</h2>
        <p>This is a test email from Thinkora. Your email automation is working! 🎉</p>
        <p>Best regards,<br>The Thinkora Team</p>
      </div>
    </body>
    </html>
  `
}