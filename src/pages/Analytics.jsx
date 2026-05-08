import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'
import { 
  TrendingUp, TrendingDown, Users, 
  Target, Calendar, Download, Eye
} from 'lucide-react'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function Analytics() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30d')
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalFunnels: 0,
    totalCourses: 0,
    conversionRate: 0,
    leadsChange: 0
  })
  
  const [leadData, setLeadData] = useState([])
  const [funnelData, setFunnelData] = useState([])
  const [sourceData, setSourceData] = useState([])
  const [topFunnels, setTopFunnels] = useState([])

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  async function fetchAnalyticsData() {
    setLoading(true)
    
    const now = new Date()
    let startDate = new Date()
    let previousStartDate = new Date()
    
    if (dateRange === '7d') {
      startDate.setDate(now.getDate() - 7)
      previousStartDate.setDate(startDate.getDate() - 7)
    } else if (dateRange === '30d') {
      startDate.setDate(now.getDate() - 30)
      previousStartDate.setDate(startDate.getDate() - 30)
    } else if (dateRange === '90d') {
      startDate.setDate(now.getDate() - 90)
      previousStartDate.setDate(startDate.getDate() - 90)
    }

    const startDateStr = startDate.toISOString()
    const previousStartDateStr = previousStartDate.toISOString()

    const { data: funnels } = await supabase
      .from('funnels')
      .select('id, title, slug, created_at')
      .order('created_at', { ascending: false })

    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', startDateStr)

    const { data: previousLeads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', previousStartDateStr)
      .lt('created_at', startDateStr)

    const { count: coursesCount } = await supabase
      .from('courses')
      .select('*', { count: 'exact', head: true })

    const totalLeads = leads?.length || 0
    const totalFunnels = funnels?.length || 0
    const previousLeadsCount = previousLeads?.length || 0
    const leadsChange = previousLeadsCount ? ((totalLeads - previousLeadsCount) / previousLeadsCount) * 100 : 0
    const conversionRate = totalFunnels > 0 ? (totalLeads / totalFunnels) * 10 : 0

    // Lead acquisition by day
    const leadsByDay = {}
    leads?.forEach(lead => {
      const day = new Date(lead.created_at).toLocaleDateString()
      leadsByDay[day] = (leadsByDay[day] || 0) + 1
    })
    
    const sortedLeadData = Object.entries(leadsByDay)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))

    setLeadData(sortedLeadData)

    // Lead status distribution
    const contactedCount = leads?.filter(l => l.status === 'contacted').length || 0
    const qualifiedCount = leads?.filter(l => l.status === 'qualified').length || 0
    const convertedCount = leads?.filter(l => l.status === 'converted').length || 0
    const newCount = leads?.filter(l => l.status === 'new' || !l.status).length || 0

    setFunnelData([
      { stage: 'New', value: newCount, fill: '#7c3aed' },
      { stage: 'Contacted', value: contactedCount, fill: '#a855f7' },
      { stage: 'Qualified', value: qualifiedCount, fill: '#c084fc' },
      { stage: 'Converted', value: convertedCount, fill: '#e9d5ff' }
    ].filter(item => item.value > 0))

    // Lead sources
    const sourceMap = {}
    leads?.forEach(lead => {
      const source = lead.utm_source || 'Direct'
      sourceMap[source] = (sourceMap[source] || 0) + 1
    })
    setSourceData(Object.entries(sourceMap).map(([source, count]) => ({ source, count })))

    // Top funnels
    const funnelLeadCount = {}
    leads?.forEach(lead => {
      if (lead.funnel_id) {
        funnelLeadCount[lead.funnel_id] = (funnelLeadCount[lead.funnel_id] || 0) + 1
      }
    })
    
    const topFunnelsData = funnels
      ?.map(funnel => ({
        ...funnel,
        leads: funnelLeadCount[funnel.id] || 0
      }))
      .sort((a, b) => b.leads - a.leads)
      .slice(0, 5) || []

    setTopFunnels(topFunnelsData)

    setStats({
      totalLeads,
      totalFunnels,
      totalCourses: coursesCount || 0,
      conversionRate: Math.min(conversionRate, 100),
      leadsChange
    })

    setLoading(false)
  }

  async function exportReport() {
    const { data: leads } = await supabase.from('leads').select('*')
    const { data: funnels } = await supabase.from('funnels').select('*')
    const { data: courses } = await supabase.from('courses').select('*')
    
    const reportData = {
      generatedAt: new Date().toISOString(),
      dateRange: dateRange,
      stats: stats,
      leads: leads,
      funnels: funnels,
      courses: courses,
      sourceData: sourceData
    }
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `thinkora-analytics-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const COLORS = ['#7c3aed', '#a855f7', '#c084fc', '#e9d5ff']

  if (loading) return <div className="p-8 text-center text-purple-300">Loading analytics...</div>

  return (
    <SubscriptionGuard feature="analytics">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
            <p className="text-purple-300 mt-1">Real data from your business</p>
          </div>
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-gray-800 border border-purple-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <Button onClick={exportReport} variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ThemeCard>
            <div>
              <p className="text-sm text-purple-300">Total Leads</p>
              <p className="text-2xl font-bold text-white">{stats.totalLeads.toLocaleString()}</p>
              {stats.leadsChange !== 0 && (
                <div className={`flex items-center mt-1 ${stats.leadsChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {stats.leadsChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span className="text-xs ml-1">{Math.abs(stats.leadsChange).toFixed(1)}%</span>
                </div>
              )}
            </div>
          </ThemeCard>

          <ThemeCard>
            <div>
              <p className="text-sm text-purple-300">Total Funnels</p>
              <p className="text-2xl font-bold text-white">{stats.totalFunnels}</p>
            </div>
          </ThemeCard>

          <ThemeCard>
            <div>
              <p className="text-sm text-purple-300">Total Courses</p>
              <p className="text-2xl font-bold text-white">{stats.totalCourses}</p>
            </div>
          </ThemeCard>

          <ThemeCard>
            <div>
              <p className="text-sm text-purple-300">Conversion Rate</p>
              <p className="text-2xl font-bold text-white">{stats.conversionRate.toFixed(1)}%</p>
              <p className="text-xs text-purple-400 mt-1">Leads / Funnels</p>
            </div>
          </ThemeCard>
        </div>

        {/* Lead Acquisition Chart */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Lead Acquisition Over Time</h3>
          {leadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={leadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed' }} />
                <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} dot={{ fill: '#7c3aed' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-purple-300">No lead data available for this period</div>
          )}
        </ThemeCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lead Status Distribution */}
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4">Lead Status Distribution</h3>
            {funnelData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={funnelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-purple-300">No lead data available</div>
            )}
          </ThemeCard>

          {/* Lead Sources */}
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4">Lead Sources</h3>
            {sourceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    dataKey="count"
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-purple-300">No source data available</div>
            )}
          </ThemeCard>
        </div>

        {/* Top Funnels Table */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Top Performing Funnels</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-800">
                  <th className="text-left py-3 px-2 text-purple-300">Funnel</th>
                  <th className="text-left py-3 px-2 text-purple-300">Slug</th>
                  <th className="text-left py-3 px-2 text-purple-300">Leads</th>
                  <th className="text-left py-3 px-2 text-purple-300">Created</th>
                </tr>
              </thead>
              <tbody>
                {topFunnels.length > 0 ? (
                  topFunnels.map((funnel) => (
                    <tr key={funnel.id} className="border-b border-purple-800/50 hover:bg-purple-900/20">
                      <td className="py-3 px-2 text-white">{funnel.title}</td>
                      <td className="py-3 px-2 text-gray-300">/{funnel.slug}</td>
                      <td className="py-3 px-2 text-gray-300">{funnel.leads}</td>
                      <td className="py-3 px-2 text-gray-300">{new Date(funnel.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-purple-300">No funnels with leads yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </ThemeCard>

        {/* Note */}
        <div className="bg-purple-900/20 border border-purple-800/50 rounded-lg p-4 text-center">
          <p className="text-purple-300 text-sm">
            📊 Revenue tracking will appear here once you connect Stripe/Razorpay.
          </p>
        </div>
      </div>
    </SubscriptionGuard>
  )
}