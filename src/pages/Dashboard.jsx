import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

export default function Dashboard() {
  const { user } = useAuth()
  const [leads, setLeads] = useState(100)
  const [roi, setRoi] = useState(0)
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalFunnels: 0,
    totalCourses: 0
  })

  useEffect(() => {
    const estimatedSavings = leads * 15
    setRoi(estimatedSavings)
    fetchStats()
  }, [leads])

  async function fetchStats() {
    const { count: leadsCount } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
    
    const { count: funnelsCount } = await supabase
      .from('funnels')
      .select('*', { count: 'exact', head: true })
    
    const { count: coursesCount } = await supabase
      .from('courses')
      .select('*', { count: 'exact', head: true })
    
    setStats({
      totalLeads: leadsCount || 0,
      totalFunnels: funnelsCount || 0,
      totalCourses: coursesCount || 0
    })
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Analytics Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500 mb-1">Total Leads</p>
          <p className="text-3xl font-bold text-gray-800">{stats.totalLeads}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500 mb-1">Total Funnels</p>
          <p className="text-3xl font-bold text-gray-800">{stats.totalFunnels}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500 mb-1">Total Courses</p>
          <p className="text-3xl font-bold text-gray-800">{stats.totalCourses}</p>
        </div>
      </div>
      
      {/* ROI Calculator */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Interactive ROI Projection</h3>
        <p className="text-gray-600 mb-4">Adjust your monthly leads to see potential savings:</p>
        
        <input 
          type="range" 
          min="10" 
          max="1000" 
          value={leads} 
          onChange={(e) => setLeads(parseInt(e.target.value))} 
          className="w-full mb-4"
        />
        
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-1">Monthly Leads: <strong className="text-gray-800">{leads}</strong></p>
          <h2 className="text-2xl font-bold text-green-600">
            Projected Monthly Savings: ${roi.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-gray-600">
          Status: <span className="text-green-600 font-medium">● AI Engine Online</span>
        </p>
        <p className="text-gray-500 text-sm mt-2">
          Logged in as: <strong>{user?.email}</strong>
        </p>
      </div>
    </div>
  )
}