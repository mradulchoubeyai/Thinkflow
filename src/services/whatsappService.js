// src/services/whatsappService.js

const WHATSAPP_API_VERSION = 'v22.0';

/**
 * Send WhatsApp message via Cloud API using client's own credentials
 * @param {string} to - Phone number with country code (e.g., 919876543210)
 * @param {string} message - Text message to send
 * @param {string} clientToken - Client's WhatsApp API token
 * @param {string} clientPhoneId - Client's Phone Number ID
 * @returns {Promise<object>}
 */
export async function sendWhatsAppMessage(to, message, clientToken, clientPhoneId) {
  if (!clientToken || !clientPhoneId) {
    throw new Error('WhatsApp API credentials not provided');
  }

  const cleanPhone = to.replace(/\D/g, '');

  try {
    const response = await fetch(
      `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${clientPhoneId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${clientToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: cleanPhone,
          type: 'text',
          text: {
            preview_url: false,
            body: message.substring(0, 4096)
          }
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('WhatsApp API error:', data);
      throw new Error(data.error?.message || 'Failed to send message');
    }

    return {
      success: true,
      messageId: data.messages?.[0]?.id,
      status: 'sent'
    };
  } catch (error) {
    console.error('WhatsApp send failed:', error);
    throw error;
  }
}

/**
 * Send bulk WhatsApp messages using client's credentials
 * @param {Array} leads - Array of { phone, name } objects
 * @param {string} message - Template message (use {{name}} for personalization)
 * @param {string} clientToken - Client's WhatsApp API token
 * @param {string} clientPhoneId - Client's Phone Number ID
 * @param {Function} onProgress - Callback(progress: {sent, failed, total})
 * @returns {Promise<object>}
 */
export async function sendBulkWhatsApp(leads, message, clientToken, clientPhoneId, onProgress) {
  const results = { sent: 0, failed: 0, total: leads.length };
  const BATCH_SIZE = 5;
  const BATCH_DELAY = 2000; // 2 seconds between batches

  for (let i = 0; i < leads.length; i += BATCH_SIZE) {
    const batch = leads.slice(i, i + BATCH_SIZE);
    
    const batchResults = await Promise.allSettled(
      batch.map(async (lead) => {
        try {
          const personalized = message.replace(/\{\{name\}\}/g, lead.name || 'there');
          await sendWhatsAppMessage(lead.phone, personalized, clientToken, clientPhoneId);
          results.sent++;
        } catch (err) {
          console.error(`Failed for ${lead.name}:`, err.message);
          results.failed++;
        }
        onProgress?.({ ...results });
      })
    );

    // Wait between batches
    if (i + BATCH_SIZE < leads.length) {
      await new Promise(r => setTimeout(r, BATCH_DELAY));
    }
  }

  return results;
}

/**
 * Check if WhatsApp API is configured for the current user
 * @returns {boolean}
 */
export function isWhatsAppConfigured() {
  // This is checked per-client via profiles table, not env vars
  return true; // Placeholder - actual check done in Leads.jsx via profiles
}