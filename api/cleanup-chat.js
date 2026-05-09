// api/cleanup-chat.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  // Only allow GET or POST from Vercel Cron
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { error } = await supabase.rpc('delete_old_chat_messages');
  
  if (error) {
    console.error('Cleanup error:', error);
    return res.status(500).json({ error: error.message });
  }
  
  return res.status(200).json({ success: true, message: 'Old messages deleted' });
}