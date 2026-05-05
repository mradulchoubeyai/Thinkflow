import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { tw } from '../theme' 
import ThemeCard from '../components/ui/ThemeCard'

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
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back, {user?.email}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ThemeCard>
          <h3 className="text-sm font-medium text-gray-400">Total Funnels</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalFunnels}</p>
        </ThemeCard>
        <ThemeCard>
          <h3 className="text-sm font-medium text-gray-400">Total Leads</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalLeads}</p>
        </ThemeCard>
        <ThemeCard>
          <h3 className="text-sm font-medium text-gray-400">Total Courses</h3>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalCourses}</p>
        </ThemeCard>
      </div>
    </div>
  )
}