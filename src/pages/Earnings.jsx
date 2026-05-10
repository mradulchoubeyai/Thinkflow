// src/pages/Earnings.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ThemeCard from '../components/ui/ThemeCard'
import { Users, BookOpen, Download, CreditCard, Clock, IndianRupee, X, Send } from 'lucide-react'
import { Button } from '../components/ui/button'

export default function Earnings() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [earnings, setEarnings] = useState({
    totalStudents: 0, totalRevenue: 0, coachPayout: 0,
    platformFee: 0, paidOut: 0, pending: 0
  })
  const [courses, setCourses] = useState([])
  const [payoutHistory, setPayoutHistory] = useState([])

  // Payout request states
  const [showPayoutModal, setShowPayoutModal] = useState(false)
  const [payoutAmount, setPayoutAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [upiId, setUpiId] = useState('')
  const [requesting, setRequesting] = useState(false)
  const [requestSuccess, setRequestSuccess] = useState(false)

  const COACH_SHARE = 0.85
  const PLATFORM_SHARE = 0.15

  useEffect(() => {
    fetchEarningsData()
  }, [])

  async function fetchEarningsData() {
    setLoading(true)

    const { data: courseData } = await supabase
      .from('courses')
      .select('id, title, price, created_at')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })

    if (courseData && courseData.length > 0) {
      const courseIds = courseData.map(c => c.id)

      const { data: enrollData } = await supabase
        .from('enrollments')
        .select('course_id')
        .in('course_id', courseIds)

      const { data: invoiceData } = await supabase
        .from('invoices')
        .select('course_id, amount, status')
        .in('course_id', courseIds)
        .eq('status', 'paid')

      let totalStudents = 0, totalRevenue = 0

      const courseDetails = courseData.map(course => {
        const students = enrollData?.filter(e => e.course_id === course.id).length || 0
        const revenue = invoiceData?.filter(inv => inv.course_id === course.id)?.reduce((sum, inv) => sum + (inv.amount || 0), 0) || 0
        totalStudents += students
        totalRevenue += revenue
        return { ...course, studentCount: students, revenue }
      })

      const coachPayout = +(totalRevenue * COACH_SHARE).toFixed(2)
      const platformFee = +(totalRevenue * PLATFORM_SHARE).toFixed(2)

      const { data: payouts } = await supabase
        .from('payouts')
        .select('*')
        .eq('coach_id', user?.id)
        .order('created_at', { ascending: false })

      const totalPaidOut = payouts?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      setEarnings({
        totalStudents, totalRevenue: +totalRevenue.toFixed(2),
        coachPayout, platformFee,
        paidOut: +totalPaidOut.toFixed(2),
        pending: +(coachPayout - totalPaidOut).toFixed(2)
      })
      setCourses(courseDetails)
      setPayoutHistory(payouts || [])
    } else {
      setEarnings({ totalStudents: 0, totalRevenue: 0, coachPayout: 0, platformFee: 0, paidOut: 0, pending: 0 })
      setCourses([])
      setPayoutHistory([])
    }

    setLoading(false)
  }

  function formatINR(amount) {
    return '₹' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  async function requestPayout(e) {
    e.preventDefault()
    const amount = parseFloat(payoutAmount)
    if (!amount || amount <= 0) { alert('Please enter a valid amount'); return }
    if (amount > earnings.pending) { alert(`You can only request up to ${formatINR(earnings.pending)}`); return }

    setRequesting(true)
    const { error } = await supabase.from('payout_requests').insert([{
      coach_id: user?.id, amount, available_balance: earnings.pending,
      payment_method: paymentMethod, upi_id: paymentMethod === 'upi' ? upiId : null, status: 'pending'
    }])

    if (error) { alert('Error: ' + error.message) }
    else {
      setRequestSuccess(true)
      setTimeout(() => { setShowPayoutModal(false); setRequestSuccess(false); setPayoutAmount(''); setUpiId('') }, 2000)
    }
    setRequesting(false)
  }

  function exportReport() {
    const csv = [
      'Course,Students,Revenue,Coach Share (85%),Platform Fee (15%)',
      ...courses.map(c => `"${c.title}",${c.studentCount},₹${c.revenue.toFixed(2)},₹${(c.revenue * COACH_SHARE).toFixed(2)},₹${(c.revenue * PLATFORM_SHARE).toFixed(2)}`),
      '', `Total,,₹${earnings.totalRevenue.toFixed(2)},₹${earnings.coachPayout.toFixed(2)},₹${earnings.platformFee.toFixed(2)}`
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `thinkora-earnings-${new Date().toISOString().split('T')[0]}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div></div>
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold text-white">Earnings</h1><p className="text-purple-300 text-sm mt-1">Track your course revenue and payouts</p></div>
        <Button onClick={exportReport} className="bg-purple-600 hover:bg-purple-700 text-white"><Download className="w-4 h-4 mr-2" /> Export Report</Button>
      </div>

      <div className="mb-6 p-4 bg-amber-900/20 rounded-xl border border-amber-800/50 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-600/20 flex items-center justify-center flex-shrink-0"><IndianRupee className="w-5 h-5 text-amber-400" /></div>
        <div className="text-sm"><p className="text-amber-300 font-medium">Revenue Split: 85% Coach / 15% Platform</p><p className="text-amber-400/70 text-xs mt-0.5">Payouts are processed on the 1st of every month via bank transfer. Pending amount: <span className="text-white font-bold">{formatINR(earnings.pending)}</span></p></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <ThemeCard className="hover:border-purple-600/50 transition"><Users className="w-5 h-5 text-blue-400 mb-2" /><p className="text-2xl font-bold text-white">{earnings.totalStudents}</p><p className="text-gray-400 text-xs">Total Students</p></ThemeCard>
        <ThemeCard className="hover:border-purple-600/50 transition"><IndianRupee className="w-5 h-5 text-green-400 mb-2" /><p className="text-2xl font-bold text-white">{formatINR(earnings.totalRevenue)}</p><p className="text-gray-400 text-xs">Total Revenue</p></ThemeCard>
        <ThemeCard className="hover:border-purple-600/50 transition"><IndianRupee className="w-5 h-5 text-amber-400 mb-2" /><p className="text-2xl font-bold text-white">{formatINR(earnings.coachPayout)}</p><p className="text-gray-400 text-xs">Your Share (85%)</p></ThemeCard>
        <ThemeCard className="hover:border-purple-600/50 transition"><CreditCard className="w-5 h-5 text-purple-400 mb-2" /><p className="text-2xl font-bold text-white">{formatINR(earnings.paidOut)}</p><p className="text-gray-400 text-xs">Already Paid Out</p></ThemeCard>
      </div>

      <div className="mb-8">
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-purple-400" /> Course-wise Breakdown</h2>
        <div className="overflow-x-auto bg-purple-900/30 rounded-xl border border-purple-800/50">
          <table className="w-full">
            <thead className="bg-purple-900/50 border-b border-purple-800/50">
              <tr><th className="text-left p-4 text-sm font-semibold text-purple-300">Course</th><th className="text-center p-4 text-sm font-semibold text-purple-300">Price</th><th className="text-center p-4 text-sm font-semibold text-purple-300">Students</th><th className="text-center p-4 text-sm font-semibold text-purple-300">Revenue</th><th className="text-center p-4 text-sm font-semibold text-purple-300">Your Share (85%)</th></tr>
            </thead>
            <tbody>
              {courses.length === 0 ? <tr><td colSpan="5" className="text-center py-8 text-gray-500">No courses yet</td></tr> :
                courses.map(course => (
                  <tr key={course.id} className="border-b border-purple-800/30 hover:bg-purple-900/20">
                    <td className="p-4 text-white text-sm">{course.title}</td><td className="p-4 text-center text-gray-300 text-sm">{formatINR(course.price)}</td>
                    <td className="p-4 text-center text-white font-medium">{course.studentCount}</td><td className="p-4 text-center text-green-400 font-medium">{formatINR(course.revenue)}</td>
                    <td className="p-4 text-center text-amber-400 font-medium">{formatINR(course.revenue * COACH_SHARE)}</td>
                  </tr>
                ))
              }
            </tbody>
            {courses.length > 0 && (
              <tfoot className="bg-purple-900/30"><tr><td className="p-4 text-white font-bold">Total</td><td className="p-4"></td><td className="p-4 text-center text-white font-bold">{earnings.totalStudents}</td><td className="p-4 text-center text-green-400 font-bold">{formatINR(earnings.totalRevenue)}</td><td className="p-4 text-center text-amber-400 font-bold">{formatINR(earnings.coachPayout)}</td></tr></tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Request Payout Button */}
      {earnings.pending > 0 && (
        <div className="mb-6 text-center">
          <Button onClick={() => setShowPayoutModal(true)} className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 text-lg font-semibold">
            <IndianRupee className="w-5 h-5 mr-2" /> Request Payout
          </Button>
          <p className="text-gray-500 text-xs mt-2">Available for payout: {formatINR(earnings.pending)}</p>
        </div>
      )}

      {/* Payout Request Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-gray-900 rounded-xl border border-purple-800/50 p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-white">Request Payout</h2><button onClick={() => setShowPayoutModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
            {requestSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4"><Send className="w-8 h-8 text-green-400" /></div>
                <p className="text-white font-semibold text-lg">Payout Requested!</p><p className="text-gray-400 text-sm mt-1">Your request has been submitted. Payouts processed within 24-48 hours.</p>
              </div>
            ) : (
              <form onSubmit={requestPayout} className="space-y-4">
                <div className="p-3 bg-amber-900/20 rounded-lg border border-amber-800/50 text-sm text-amber-300">Available balance: <span className="text-white font-bold">{formatINR(earnings.pending)}</span></div>
                <div><label className="block text-sm text-purple-300 mb-1">Amount (₹)</label><input type="number" value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} placeholder={`Max: ${earnings.pending.toFixed(2)}`} max={earnings.pending} min={1} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm text-purple-300 mb-1">Payment Method</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPaymentMethod('upi')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${paymentMethod === 'upi' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}>UPI</button>
                    <button type="button" onClick={() => setPaymentMethod('bank')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${paymentMethod === 'bank' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}>Bank Transfer</button>
                  </div>
                </div>
                {paymentMethod === 'upi' ? (
                  <div><label className="block text-sm text-purple-300 mb-1">UPI ID</label><input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required /></div>
                ) : (
                  <div className="text-center py-4 text-gray-400 text-sm">Bank transfer details will be collected after request approval.</div>
                )}
                <Button type="submit" disabled={requesting || !payoutAmount} className="w-full bg-amber-600 hover:bg-amber-700 text-white">{requesting ? 'Submitting...' : 'Submit Payout Request'}</Button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Payout History */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-purple-400" /> Payout History</h2>
        {payoutHistory.length === 0 ? (
          <ThemeCard><div className="text-center py-8"><CreditCard className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-gray-400">No payouts yet</p><p className="text-gray-500 text-sm mt-1">Payouts are processed monthly</p></div></ThemeCard>
        ) : (
          <div className="space-y-2">
            {payoutHistory.map(payout => (
              <ThemeCard key={payout.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-green-600/20 flex items-center justify-center"><IndianRupee className="w-5 h-5 text-green-400" /></div><div><p className="text-white font-medium">{formatINR(payout.amount)}</p><p className="text-gray-400 text-xs">{new Date(payout.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div></div>
                <span className="text-xs px-2 py-1 rounded-full bg-green-900/50 text-green-300 border border-green-700">{payout.status || 'Paid'}</span>
              </ThemeCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}