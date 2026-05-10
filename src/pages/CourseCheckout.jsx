// src/pages/CourseCheckout.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import { BookOpen, Check, ArrowLeft, Shield, Lock } from 'lucide-react'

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
    if (!course) return
    setPaying(true)

    try {
      // Create Razorpay order for course
      const res = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: course.price,
          plan_name: course.title,
          billing_cycle: 'one-time',
          user_id: user.id,
          type: 'course_purchase',
          course_id: course.id,
          coach_id: course.user_id
        })
      })

      const order = await res.json()

      if (!order.id) {
        alert('Could not create payment. Try again.')
        setPaying(false)
        return
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: 'INR',
        name: 'Thinkora Learn',
        description: course.title,
        order_id: order.id,
        handler: async function (response) {
          // Verify payment
          const verifyRes = await fetch('/api/verify-razorpay-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...response,
              order_id: order.id,
              course_id: course.id,
              coach_id: course.user_id,
              amount: course.price,
              type: 'course_purchase'
            })
          })

          const verifyData = await verifyRes.json()

          if (verifyData.success) {
            // Enroll student
            const { error: enrollError } = await supabase.from('enrollments').insert([{
              course_id: course.id,
              student_id: user.id,
              progress: 0,
              completed_lessons: []
            }])

            if (enrollError) {
              console.error('Enroll error:', enrollError)
              alert('Payment successful but enrollment failed. Contact support.')
            }

            alert('✅ Payment successful! You are now enrolled.')
            navigate('/learn')
          } else {
            alert('Payment verification failed. Please contact support.')
          }
        },
        modal: {
          ondismiss: function () {
            setPaying(false)
          }
        },
        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email || ''
        },
        theme: { color: '#2563eb' }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', function (response) {
        alert('Payment failed. Please try again.')
        setPaying(false)
      })
      rzp.open()
    } catch (err) {
      console.error('Payment error:', err)
      alert('Something went wrong. Try again.')
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-white">Course not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-blue-400 hover:text-blue-300 text-sm mb-6 flex items-center gap-1">
        <ArrowLeft className="w-3 h-3" /> Back
      </button>

      <ThemeCard className="p-6">
        <h1 className="text-xl font-bold text-white mb-6">Complete Your Enrollment</h1>

        {/* Course Summary */}
        <div className="flex gap-4 mb-6 p-4 bg-blue-900/20 rounded-xl border border-blue-800/50">
          <BookOpen className="w-12 h-12 text-blue-400 flex-shrink-0" />
          <div>
            <h3 className="text-white font-semibold text-lg">{course.title}</h3>
            <p className="text-gray-400 text-sm mt-1">{course.description || 'Premium course'}</p>
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-3 mb-6 p-4 bg-gray-800/30 rounded-xl">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Course Fee</span>
            <span className="text-white">₹{course.price}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Tax</span>
            <span className="text-green-400">Included</span>
          </div>
          <div className="border-t border-gray-700 pt-3 flex justify-between font-bold">
            <span className="text-white">Total</span>
            <span className="text-white text-xl">₹{course.price}</span>
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-300"><Check className="w-4 h-4 text-green-400" /> Full lifetime access</div>
          <div className="flex items-center gap-2 text-sm text-gray-300"><Check className="w-4 h-4 text-green-400" /> Certificate on completion</div>
          <div className="flex items-center gap-2 text-sm text-gray-300"><Check className="w-4 h-4 text-green-400" /> Learn at your own pace</div>
          <div className="flex items-center gap-2 text-sm text-gray-300"><Check className="w-4 h-4 text-green-400" /> Mobile & desktop access</div>
        </div>

        <Button
          onClick={handlePayment}
          disabled={paying}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
        >
          {paying ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" /> Pay ₹{course.price} & Enroll
            </span>
          )}
        </Button>

        <p className="text-gray-500 text-xs text-center mt-4 flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" /> Secure payment powered by Razorpay
        </p>
      </ThemeCard>
    </div>
  )
}