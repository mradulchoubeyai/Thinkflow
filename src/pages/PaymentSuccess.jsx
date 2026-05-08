import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle, ArrowRight, Download, CreditCard } from 'lucide-react'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const [paymentId, setPaymentId] = useState(null)
  const [orderId, setOrderId] = useState(null)
  const [amount, setAmount] = useState(null)
  const [planName, setPlanName] = useState(null)

  useEffect(() => {
    const payment = searchParams.get('payment_id')
    const order = searchParams.get('order_id')
    const amt = searchParams.get('amount')
    const plan = searchParams.get('plan')
    
    if (payment) setPaymentId(payment)
    if (order) setOrderId(order)
    if (amt) setAmount(amt)
    if (plan) setPlanName(plan)
    
    // Send confirmation to backend to update subscription
    const confirmPayment = async () => {
      if (payment && order) {
        try {
          await fetch('/api/confirm-razorpay-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              payment_id: payment,
              order_id: order
            })
          })
        } catch (error) {
          console.error('Failed to confirm payment:', error)
        }
      }
    }
    
    confirmPayment()
  }, [searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900 py-20">
      <div className="max-w-2xl mx-auto px-4">
        <ThemeCard className="text-center">
          {/* Success Animation */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-green-400 opacity-20"></div>
              <CheckCircle className="w-20 h-20 text-green-400 relative" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-white mb-2">Payment Successful! 🎉</h1>
          <p className="text-purple-300 mb-6">
            Thank you for your purchase. Your {planName ? `${planName} plan` : 'subscription'} is now active.
          </p>
          
          {/* Payment Details */}
          <div className="bg-purple-900/20 rounded-lg p-4 mb-6 text-left">
            <p className="text-purple-300 text-sm mb-2 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Payment Details
            </p>
            {paymentId && (
              <p className="text-xs text-purple-400 mb-1 break-all">
                <span className="font-medium">Payment ID:</span> {paymentId}
              </p>
            )}
            {orderId && (
              <p className="text-xs text-purple-400 mb-1 break-all">
                <span className="font-medium">Order ID:</span> {orderId}
              </p>
            )}
            {amount && (
              <p className="text-xs text-purple-400">
                <span className="font-medium">Amount:</span> ₹{amount}
              </p>
            )}
          </div>
          
          <div className="space-y-3">
            <Link to="/dashboard">
              <Button className="w-full bg-purple-600 text-white hover:bg-purple-700">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            
            <Link to="/billing">
              <Button variant="outline" className="w-full border-purple-600 text-purple-300 hover:bg-purple-800">
                View Billing Settings
              </Button>
            </Link>
          </div>
          
          <div className="mt-6 pt-6 border-t border-purple-800/50">
            <p className="text-sm text-purple-400">
              A receipt has been sent to your email address.
              Need help? <Link to="/support" className="text-purple-300 underline">Contact support</Link>
            </p>
            <p className="text-xs text-purple-500 mt-2">
              Your subscription will automatically renew unless cancelled.
              You can cancel anytime from your billing settings.
            </p>
          </div>
        </ThemeCard>
      </div>
    </div>
  )
}