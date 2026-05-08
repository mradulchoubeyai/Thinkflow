// api/create-razorpay-order.js
import Razorpay from 'razorpay'

// Initialize Razorpay with your keys
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { amount, currency, notes } = req.body

    console.log('Received request:', { amount, currency, notes })

    // Validate amount (minimum 100 paise = ₹1)
    if (!amount || amount < 100) {
      return res.status(400).json({ error: 'Amount must be at least ₹1 (100 paise)' })
    }

    const options = {
      amount: Number(amount), // Already in paise from frontend
      currency: currency || 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: notes || {},
      payment_capture: 1, // Auto capture payment
    }

    console.log('Creating order with options:', options)

    const order = await razorpay.orders.create(options)

    console.log('Order created:', order.id)

    // Return order details to frontend
    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (error) {
    console.error('Razorpay order error:', error)
    res.status(500).json({ 
      error: error.message || 'Failed to create order',
      details: error
    })
  }
}