// src/pages/CourseCheckout.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { BookOpen, Check, ArrowLeft, Shield, Clock, Trophy } from 'lucide-react'

export default function CourseCheckout() {
  const { courseId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  async function fetchCourse() {
    const { data } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()
    
    if (data) setCourse(data)
    setLoading(false)
  }

  async function handlePayment() {
    setPaying(true)

    // Create Razorpay order
    const res = await fetch('/api/create-razorpay-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: course.price,
        plan_name: course.title,
        billing_cycle: 'one-time',
        user_id: user.id
      })
    })

    const order = await res.json()

    if (!order.id) {
      alert('Payment failed. Try again.')
      setPaying(false)
      return
    }

    // Open Razorpay
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: 'INR',
      name: 'Thinkora Learn',
      description: `Enrollment for ${course.title}`,
      order_id: order.id,
      handler: async function (response) {
        // Verify payment
        const verifyRes = await fetch('/api/verify-razorpay-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(response)
        })

        const verifyData = await verifyRes.json()

        if (verifyData.success) {
          // Enroll student after payment
          await supabase.from('enrollments').insert([{
            course_id: courseId,
            student_id: user.id,
            progress: 0,
            completed_lessons: []
          }])

          // Log payment for coach
          await supabase.from('invoices').insert([{
            user_id: course.user_id, // Coach gets the money
            student_id: user.id,
            course_id: courseId,
            amount: course.price,
            status: 'paid',
            type: 'course_purchase',
            razorpay_payment_id: response.razorpay_payment_id
          }])

          alert('✅ Payment successful! You are now enrolled.')
          navigate('/learn')
        } else {
          alert('Payment verification failed')
        }
      },
      prefill: {
        name: user.user_metadata?.full_name,
        email: user.email
      },
      theme: { color: '#2563eb' }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
    setPaying(false)
  }

  if (loading) return <div className="p-8 text-center text-blue-300">Loading...</div>
  if (!course) return <div className="p-8 text-center text-blue-300">Course not found</div>

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-blue-400 hover:text-blue-300 text-sm mb-4 flex items-center gap-1">
        <ArrowLeft className="w-3 h-3" /> Back
      </button>

      <ThemeCard className="p-6">
        <h1 className="text-xl font-bold text-white mb-6">Complete Your Enrollment</h1>

        {/* Course Summary */}
        <div className="flex gap-4 mb-6 p-4 bg-blue-900/20 rounded-lg border border-blue-800/50">
          <BookOpen className="w-10 h-10 text-blue-400 flex-shrink-0" />
          <div>
            <h3 className="text-white font-semibold">{course.title}</h3>
            <p className="text-gray-400 text-sm mt-1">{course.description}</p>
          </div>
        </div>

        {/* Price */}
        <div className="flex justify-between items-center mb-6 p-4 bg-gray-800/50 rounded-lg">
          <span className="text-gray-300">Course Fee</span>
          <span className="text-2xl font-bold text-white">₹{course.price}</span>
        </div>

        {/* What you get */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Check className="w-4 h-4 text-green-400" /> Full lifetime access
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Check className="w-4 h-4 text-green-400" /> Certificate on completion
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Check className="w-4 h-4 text-green-400" /> Learn at your own pace
          </div>
        </div>

        <Button
          onClick={handlePayment}
          disabled={paying}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
        >
          {paying ? 'Processing...' : `Pay ₹${course.price} & Enroll`}
        </Button>

        <p className="text-gray-500 text-xs text-center mt-4 flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" /> Secure payment powered by Razorpay
        </p>
      </ThemeCard>
    </div>
  )
}