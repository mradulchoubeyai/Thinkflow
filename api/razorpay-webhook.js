// api/razorpay-webhook.js
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

// Use VITE_SUPABASE_URL for frontend compatibility
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  const signature = req.headers['x-razorpay-signature']

  if (!secret || !signature) {
    console.error('Missing webhook secret or signature')
    return res.status(400).json({ error: 'Invalid webhook configuration' })
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(req.body))
    .digest('hex')

  if (signature !== expectedSignature) {
    console.error('Invalid webhook signature')
    return res.status(400).json({ error: 'Invalid signature' })
  }

  const { event, payload } = req.body
  console.log(`Webhook received: ${event}`)

  try {
    if (event === 'payment.captured') {
      const payment = payload.payment.entity
      const orderId = payment.order_id
      const paymentId = payment.id
      const amount = payment.amount / 100
      const email = payment.email

      console.log(`✅ Payment captured: ${paymentId} for order: ${orderId}, Amount: ₹${amount}`)

      const { data: orderData, error: orderError } = await supabase
        .from('razorpay_orders')
        .select('*')
        .eq('order_id', orderId)
        .single()

      if (orderError) {
        console.error('Order not found:', orderError)
        return res.status(200).json({ received: true })
      }

      const { user_id, plan_name, billing_cycle } = orderData

      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert({
          user_id: user_id,
          plan_name: plan_name,
          billing_cycle: billing_cycle,
          amount: amount,
          status: 'active',
          razorpay_subscription_id: paymentId,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + (billing_cycle === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        })

      if (subscriptionError) {
        console.error('Failed to update subscription:', subscriptionError)
      } else {
        console.log(`✅ Subscription activated for user: ${user_id}`)
      }

      const { error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          user_id: user_id,
          subscription_id: paymentId,
          amount: amount,
          status: 'paid',
          razorpay_payment_id: paymentId,
          razorpay_order_id: orderId,
          invoice_url: `https://dashboard.razorpay.com/app/payments/${paymentId}`,
          created_at: new Date().toISOString()
        })

      if (invoiceError) {
        console.error('Failed to create invoice:', invoiceError)
      }
    }

    else if (event === 'payment.failed') {
      const payment = payload.payment.entity
      const orderId = payment.order_id
      const paymentId = payment.id
      const errorDescription = payment.error_description

      console.log(`❌ Payment failed: ${paymentId} for order: ${orderId}, Error: ${errorDescription}`)

      await supabase
        .from('razorpay_orders')
        .update({ status: 'failed', error_message: errorDescription })
        .eq('order_id', orderId)
    }

    res.status(200).json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}