// At the very top of emailService.js
console.log('========== EMAIL SERVICE DEBUG ==========')
console.log('VITE_RESEND_API_KEY exists?', !!import.meta.env.VITE_RESEND_API_KEY)
console.log('First 10 chars of key:', import.meta.env.VITE_RESEND_API_KEY?.substring(0, 10))
console.log('==========================================')

import { Resend } from 'resend'
export async function sendEmail({ to, subject, html }) {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, html }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('API error:', data)
      return { success: false, error: data.error }
    }

    return { success: true, data }
  } catch (error) {
    console.error('Send failed:', error)
    return { success: false, error: error.message }
  }
}

const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY

// Log if API key is missing (helps with debugging)
if (!RESEND_API_KEY) {
  console.error('❌ VITE_RESEND_API_KEY is missing! Add it to your environment variables.')
} else {
  console.log('✅ Resend API key found, length:', RESEND_API_KEY.length)
}

const resend = new Resend(RESEND_API_KEY)

export async function sendEmail({ to, subject, html }) {
  try {
    console.log(`📧 Attempting to send email to: ${to}`)
    
    if (!RESEND_API_KEY) {
      throw new Error('Resend API key is not configured')
    }

    const { data, error } = await resend.emails.send({
      from: 'Thinkora <onboarding@resend.dev>',
      to,
      subject,
      html,
    })

    if (error) {
      console.error('❌ Resend error:', error)
      return { success: false, error: error.message }
    }

    console.log(`✅ Email sent successfully to ${to}`, data?.id)
    return { success: true, data }
  } catch (error) {
    console.error('❌ Email send exception:', error.message)
    return { success: false, error: error.message }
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
          <p>You're receiving this because you subscribed to updates from Thinkora.</p>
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

// Test function to verify Resend connection
export async function testResendConnection(testEmail) {
  console.log('🧪 Testing Resend connection...')
  
  const result = await sendEmail({
    to: testEmail,
    subject: 'Thinkora Test - API Connection Working!',
    html: `
      <!DOCTYPE html>
      <html>
      <body>
        <h1>✅ Test Successful!</h1>
        <p>Your Resend API key is working correctly.</p>
        <p>Time: ${new Date().toLocaleString()}</p>
      </body>
      </html>
    `
  })
  
  if (result.success) {
    console.log('✅ Test email sent successfully!')
  } else {
    console.error('❌ Test failed:', result.error)
  }
  
  return result
}