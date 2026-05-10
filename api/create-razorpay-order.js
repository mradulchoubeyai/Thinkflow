// api/create-razorpay-order.js
import Razorpay from 'razorpay'
import { createClient } from '@supabase/supabase-js'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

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
    const { amount, plan_name, billing_cycle, user_id, course_id, coach_id, type } = req.body

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' })
    }

    // Convert rupees to paise
    const amountInPaise = Math.round(Number(amount) * 100)

    if (amountInPaise < 100) {
      return res.status(400).json({ error: 'Amount must be at least ₹1' })
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: {
        user_id: user_id || '',
        plan_name: plan_name || 'Course Purchase',
        billing_cycle: billing_cycle || 'one-time',
        type: type || 'subscription',
        course_id: course_id || '',
        coach_id: coach_id || ''
      },
      payment_capture: 1
    }

    console.log('Creating Razorpay order:', JSON.stringify(options, null, 2))

    const order = await razorpay.orders.create(options)

    console.log('✅ Order created:', order.id)

    // Store order in database
    const { error: dbError } = await supabase
      .from('razorpay_orders')
      .insert({
        order_id: order.id,
        user_id: user_id,
        amount: Number(amount),
        plan_name: plan_name || 'Course Purchase',
        billing_cycle: billing_cycle || 'one-time',
        status: 'created',
        created_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('Failed to store order:', dbError)
    }

    return res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    })
  } catch (error) {
    console.error('❌ Razorpay error:', error)
    return res.status(500).json({ 
      error: error.message || 'Failed to create order' 
    })
  }
}