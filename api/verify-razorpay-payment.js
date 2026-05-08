// api/verify-razorpay-payment.js
import crypto from 'crypto'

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
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const secret = process.env.RAZORPAY_KEY_SECRET
    const body = razorpay_order_id + '|' + razorpay_payment_id

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex')

    const isValid = expectedSignature === razorpay_signature

    if (isValid) {
      // Payment is verified - update your database here
      // You can update user subscription status, etc.
      res.status(200).json({ 
        success: true, 
        message: 'Payment verified successfully',
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id
      })
    } else {
      res.status(400).json({ error: 'Invalid signature - payment tampered' })
    }
  } catch (error) {
    console.error('Verification error:', error)
    res.status(500).json({ error: error.message })
  }
}