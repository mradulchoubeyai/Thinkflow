// api/verify-razorpay-payment.js
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      course_id,
      coach_id,
      amount,
      user_id,
      type 
    } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing required payment fields' })
    }

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET
    const body = razorpay_order_id + '|' + razorpay_payment_id

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex')

    const isValid = expectedSignature === razorpay_signature

    if (!isValid) {
      console.error('❌ Signature mismatch')
      return res.status(400).json({ success: false, error: 'Invalid signature - payment tampered' })
    }

    console.log('✅ Payment verified:', razorpay_payment_id)

    // Update order status
    await supabase
      .from('razorpay_orders')
      .update({ status: 'paid' })
      .eq('order_id', razorpay_order_id)

    // Save invoice
    const invoiceData = {
      user_id: coach_id || user_id,
      amount: amount || 0,
      status: 'paid',
      razorpay_payment_id,
      razorpay_order_id,
      type: type || 'subscription'
    }

    if (course_id) {
      invoiceData.course_id = course_id
    }

    const { error: invoiceError } = await supabase
      .from('invoices')
      .insert([invoiceData])

    if (invoiceError) {
      console.error('Invoice save error:', invoiceError)
    }

    // If course purchase, enroll student automatically
    if (type === 'course_purchase' && course_id && user_id) {
      // Check if already enrolled
      const { data: existing } = await supabase
        .from('enrollments')
        .select('id')
        .eq('course_id', course_id)
        .eq('student_id', user_id)
        .single()

      if (!existing) {
        const { error: enrollError } = await supabase
          .from('enrollments')
          .insert([{
            course_id: course_id,
            student_id: user_id,
            progress: 0,
            completed_lessons: []
          }])

        if (enrollError) {
          console.error('❌ Enroll error:', enrollError)
        } else {
          console.log('✅ Student enrolled in course:', course_id)
        }
      } else {
        console.log('⚠️ Student already enrolled')
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id
    })
  } catch (error) {
    console.error('❌ Verification error:', error)
    return res.status(500).json({ success: false, error: error.message })
  }
}