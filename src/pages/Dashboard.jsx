import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ totalFunnels: 0, totalLeads: 0, totalCourses: 0 })

  useEffect(() => {
    fetchStats()
  }, [])

  async function fetchStats() {
    const { count: funnels } = await supabase.from('funnels').select('*', { count: 'exact', head: true })
    const { count: leads } = await supabase.from('leads').select('*', { count: 'exact', head: true })
    const { count: courses } = await supabase.from('courses').select('*', { count: 'exact', head: true })
    setStats({ totalFunnels: funnels || 0, totalLeads: leads || 0, totalCourses: courses || 0 })
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Thinkora Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {user?.email}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Funnels</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalFunnels}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Leads</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalLeads}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Courses</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalCourses}</p>
        </div>
      </div>
    </div>
  )
}