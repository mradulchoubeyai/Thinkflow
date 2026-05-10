// api/verify-razorpay-payment.js
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { 
    razorpay_payment_id, 
    razorpay_order_id, 
    razorpay_signature,
    course_id,
    coach_id,
    amount,
    type 
  } = req.body;

  // Verify signature
  const sign = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(sign)
    .digest('hex');

  if (razorpay_signature !== expectedSign) {
    return res.status(400).json({ success: false, error: 'Invalid signature' });
  }

  try {
    // Get user from order notes
    const { user_id } = req.body;

    // Create invoice record
    const { error: invoiceError } = await supabase.from('invoices').insert([{
      user_id: coach_id || user_id,
      student_id: type === 'course_purchase' ? user_id : null,
      course_id: course_id || null,
      amount: amount,
      status: 'paid',
      razorpay_payment_id,
      razorpay_order_id,
      type: type || 'subscription'
    }]);

    if (invoiceError) {
      console.error('Invoice error:', invoiceError);
    }

    // If course purchase, enroll student
    if (type === 'course_purchase' && course_id) {
      const { error: enrollError } = await supabase.from('enrollments').insert([{
        course_id: course_id,
        student_id: user_id,
        progress: 0,
        completed_lessons: []
      }]);

      if (enrollError) {
        console.error('Enroll error:', enrollError);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};