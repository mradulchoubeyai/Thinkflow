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
    const { amount, currency, notes } = req.body

    if (!amount || amount < 100) {
      return res.status(400).json({ error: 'Amount must be at least ₹1 (100 paise)' })
    }

    const options = {
      amount: Number(amount),
      currency: currency || 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: notes || {},
      payment_capture: 1,
    }

    const order = await razorpay.orders.create(options)

    // Store order in database for webhook reference
    const { error: dbError } = await supabase
      .from('razorpay_orders')
      .insert({
        order_id: order.id,
        user_id: notes.user_id,
        amount: amount / 100,
        plan_name: notes.plan_name,
        billing_cycle: notes.billing_cycle,
        status: 'created',
        created_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('Failed to store order:', dbError)
    }

    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (error) {
    console.error('Razorpay error:', error)
    res.status(500).json({ error: error.message || 'Failed to create order' })
  }
}