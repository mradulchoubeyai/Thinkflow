// api/create-razorpay-order.js
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export default async function handler(req, res) {
  // Enable CORS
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
    const { amount, currency, receipt, notes } = req.body

    console.log('Creating order with amount:', amount)

    // Validate amount
    if (!amount || amount < 100) { // 100 paise = ₹1
      return res.status(400).json({ error: 'Amount must be at least ₹1 (100 paise)' })
    }

    const options = {
      amount: Math.round(amount), // Amount in paise
      currency: currency || 'INR',
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
    }

    const order = await razorpay.orders.create(options)

    console.log('Order created:', order.id)

    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (error) {
    console.error('Razorpay order error:', error)
    res.status(500).json({ error: error.message || 'Failed to create order' })
  }
}