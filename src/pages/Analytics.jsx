import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'
import { 
  TrendingUp, TrendingDown, DollarSign, Users, 
  ShoppingCart, Target, Calendar, Download, Eye, MousePointerClick, ArrowUp, ArrowDown
} from 'lucide-react'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'

export default function Analytics() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30d')
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalLeads: 0,
    totalOrders: 0,
    totalFunnels: 0,
    conversionRate: 0,
    funnelViews: 0,
    revenueChange: 0,
    leadsChange: 0,
    ordersChange: 0,
    viewsChange: 0
  })
  
  const [revenueData, setRevenueData] = useState([])
  const [leadData, setLeadData] = useState([])
  const [funnelData, setFunnelData] = useState([])
  const [sourceData, setSourceData] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [topFunnels, setTopFunnels] = useState([])

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  async function fetchAnalyticsData() {
    setLoading(true)
    
    // Calculate date range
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

    // Fetch funnels
    const { data: funnels } = await supabase
      .from('funnels')
      .select('id, title, slug, created_at')
      .order('created_at', { ascending: false })

    // Fetch leads
    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', startDate.toISOString())

    // Fetch previous period leads for comparison
    const { data: previousLeads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', previousStartDate.toISOString())
      .lt('created_at', startDate.toISOString())

    // Fetch funnel views (from analytics_events table - you can create this)
    // For now, using mock data or leads as proxy
    const totalLeads = leads?.length || 0
    const previousLeadsCount = previousLeads?.length || 0
    const leadsChange = previousLeadsCount ? ((totalLeads - previousLeadsCount) / previousLeadsCount) * 100 : 0

    // Calculate conversion rate (leads / funnel views)
    // This is a placeholder - you can implement proper tracking
    const conversionRate = totalLeads > 0 ? 15.2 : 0 // Mock for now

    // Generate revenue by day data (mock for now - will come from orders table)
    const revenueByDay = {}
    for (let i = 0; i < (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90); i++) {
      const date = new Date(now)
      date.setDate(now.getDate() - i)
      const dateStr = date.toLocaleDateString()
      revenueByDay[dateStr] = Math.floor(Math.random() * 5000) + 500
    }
    setRevenueData(Object.entries(revenueByDay).map(([date, amount]) => ({ date, amount })))

    // Generate lead acquisition data
    const leadsByDay = {}
    leads?.forEach(lead => {
      const day = new Date(lead.created_at).toLocaleDateString()
      leadsByDay[day] = (leadsByDay[day] || 0) + 1
    })
    setLeadData(Object.entries(leadsByDay).map(([date, count]) => ({ date, count })))

    // Funnel conversion data
    const totalLeadsCount = leads?.length || 0
    const contactedCount = leads?.filter(l => l.status === 'contacted').length || 0
    const qualifiedCount = leads?.filter(l => l.status === 'qualified').length || 0
    const convertedCount = leads?.filter(l => l.status === 'converted').length || 0

    setFunnelData([
      { stage: 'Leads', value: totalLeadsCount, fill: '#7c3aed' },
      { stage: 'Contacted', value: contactedCount, fill: '#a855f7' },
      { stage: 'Qualified', value: qualifiedCount, fill: '#c084fc' },
      { stage: 'Converted', value: convertedCount, fill: '#e9d5ff' }
    ])

    // Lead source data (mock - you can add utm_source tracking)
    setSourceData([
      { source: 'Direct', count: 45, fill: '#7c3aed' },
      { source: 'Organic Search', count: 32, fill: '#a855f7' },
      { source: 'Social Media', count: 18, fill: '#c084fc' },
      { source: 'Referral', count: 12, fill: '#e9d5ff' }
    ])

    // Top performing funnels
    setTopFunnels(funnels?.slice(0, 5).map((f, i) => ({
      ...f,
      leads: Math.floor(Math.random() * 50) + 5,
      views: Math.floor(Math.random() * 200) + 50
    })) || [])

    // Recent orders (mock)
    setRecentOrders([
      { id: '1', amount: 2499, status: 'completed', created_at: new Date().toISOString() },
      { id: '2', amount: 999, status: 'completed', created_at: new Date().toISOString() },
      { id: '3', amount: 2499, status: 'pending', created_at: new Date().toISOString() }
    ])

    setStats({
      totalRevenue: 15780,
      totalLeads: totalLeads,
      totalOrders: 24,
      totalFunnels: funnels?.length || 0,
      conversionRate: conversionRate,
      funnelViews: 1240,
      revenueChange: 12.5,
      leadsChange: leadsChange,
      ordersChange: 8.3,
      viewsChange: 15.2
    })

    setLoading(false)
  }

  async function exportReport() {
    const reportData = {
      generatedAt: new Date().toISOString(),
      dateRange: dateRange,
      stats: stats,
      revenueData: revenueData,
      leadData: leadData,
      sourceData: sourceData,
      topFunnels: topFunnels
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-purple-300 mt-1">Track your business performance</p>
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
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Total Revenue</p>
              <p className="text-2xl font-bold text-white">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <div className={`flex items-center ${stats.revenueChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {stats.revenueChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="text-sm ml-1">{Math.abs(stats.revenueChange)}%</span>
            </div>
          </div>
        </ThemeCard>

        <ThemeCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Total Leads</p>
              <p className="text-2xl font-bold text-white">{stats.totalLeads.toLocaleString()}</p>
            </div>
            <div className={`flex items-center ${stats.leadsChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {stats.leadsChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="text-sm ml-1">{Math.abs(stats.leadsChange).toFixed(1)}%</span>
            </div>
          </div>
        </ThemeCard>

        <ThemeCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Funnel Views</p>
              <p className="text-2xl font-bold text-white">{stats.funnelViews.toLocaleString()}</p>
            </div>
            <div className={`flex items-center ${stats.viewsChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {stats.viewsChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="text-sm ml-1">{Math.abs(stats.viewsChange)}%</span>
            </div>
          </div>
        </ThemeCard>

        <ThemeCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Conversion Rate</p>
              <p className="text-2xl font-bold text-white">{stats.conversionRate.toFixed(1)}%</p>
            </div>
            <Target className="w-8 h-8 text-purple-400 opacity-50" />
          </div>
        </ThemeCard>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed' }} />
              <Area type="monotone" dataKey="amount" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </ThemeCard>

        {/* Lead Acquisition Chart */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Lead Acquisition</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={leadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed' }} />
              <Bar dataKey="count" fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </ThemeCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Conversion Funnel</h3>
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
        </ThemeCard>

        {/* Lead Sources */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4">Lead Sources</h3>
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
                <th className="text-left py-3 px-2 text-purple-300">Views</th>
                <th className="text-left py-3 px-2 text-purple-300">Leads</th>
                <th className="text-left py-3 px-2 text-purple-300">Conv. Rate</th>
                <th className="text-left py-3 px-2 text-purple-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {topFunnels.map((funnel) => (
                <tr key={funnel.id} className="border-b border-purple-800/50 hover:bg-purple-900/20">
                  <td className="py-3 px-2 text-white">{funnel.title}</td>
                  <td className="py-3 px-2 text-gray-300">{funnel.views}</td>
                  <td className="py-3 px-2 text-gray-300">{funnel.leads}</td>
                  <td className="py-3 px-2 text-gray-300">{((funnel.leads / funnel.views) * 100).toFixed(1)}%</td>
                  <td className="py-3 px-2">
                    <span className="px-2 py-1 bg-green-900/50 text-green-300 rounded-full text-xs">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ThemeCard>

      {/* Recent Orders */}
      <ThemeCard>
        <h3 className="font-semibold text-white mb-4">Recent Orders</h3>
        <div className="space-y-2">
          {recentOrders.map((order) => (
            <div key={order.id} className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg">
              <div>
                <p className="text-white font-medium">₹{order.amount}</p>
                <p className="text-xs text-purple-300">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                order.status === 'completed' ? 'bg-green-900/50 text-green-300' : 'bg-yellow-900/50 text-yellow-300'
              }`}>
                {order.status}
              </span>
            </div>
          ))}
        </div>
      </ThemeCard>
    </div>
  )
}