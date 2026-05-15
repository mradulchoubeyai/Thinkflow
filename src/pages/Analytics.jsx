// src/pages/Analytics.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend
} from 'recharts'
import { 
  TrendingUp, TrendingDown, Users, Target, Calendar, 
  Download, Eye, MousePointer, DollarSign, RefreshCw,
  BarChart3, PieChart as PieChartIcon, Activity
} from 'lucide-react'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function Analytics() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30d')
  const [stats, setStats] = useState({
    totalLeads: 0, totalFunnels: 0, totalCourses: 0,
    conversionRate: 0, leadsChange: 0, totalEmails: 0,
    totalWhatsApp: 0, totalRevenue: 0
  })
  
  const [leadData, setLeadData] = useState([])
  const [funnelData, setFunnelData] = useState([])
  const [sourceData, setSourceData] = useState([])
  const [topFunnels, setTopFunnels] = useState([])
  const [revenueData, setRevenueData] = useState([])

  useEffect(() => { fetchAnalyticsData() }, [dateRange])

  async function fetchAnalyticsData() {
    setLoading(true)
    
    const now = new Date()
    let startDate = new Date()
    let previousStartDate = new Date()
    
    if (dateRange === '7d') { startDate.setDate(now.getDate() - 7); previousStartDate.setDate(startDate.getDate() - 7) }
    else if (dateRange === '30d') { startDate.setDate(now.getDate() - 30); previousStartDate.setDate(startDate.getDate() - 30) }
    else if (dateRange === '90d') { startDate.setDate(now.getDate() - 90); previousStartDate.setDate(startDate.getDate() - 90) }

    const startDateStr = startDate.toISOString()

    // Fetch all data in parallel
    const [funnelsRes, leadsRes, coursesRes, emailRes, whatsappRes, invoiceRes] = await Promise.all([
      supabase.from('funnels').select('id, title, slug, created_at').eq('user_id', user?.id).order('created_at', { ascending: false }),
      supabase.from('leads').select('*').eq('user_id', user?.id).gte('created_at', startDateStr),
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('user_id', user?.id),
      supabase.from('email_logs').select('*', { count: 'exact', head: true }).eq('user_id', user?.id).gte('created_at', startDateStr),
      supabase.from('whatsapp_messages').select('*', { count: 'exact', head: true }).eq('user_id', user?.id).gte('created_at', startDateStr),
      supabase.from('invoices').select('amount, created_at').eq('user_id', user?.id).eq('status', 'paid').gte('created_at', startDateStr)
    ])

    const funnels = funnelsRes.data || []
    const leads = leadsRes.data || []
    const totalRevenue = (invoiceRes.data || []).reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0)

    // Lead acquisition by day
    const leadsByDay = {}
    leads.forEach(lead => {
      const day = new Date(lead.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      leadsByDay[day] = (leadsByDay[day] || 0) + 1
    })
    setLeadData(Object.entries(leadsByDay).map(([date, count]) => ({ date, count })).sort((a, b) => new Date(a.date) - new Date(b.date)))

    // Lead status distribution
    const statusCounts = { new: 0, contacted: 0, qualified: 0, lost: 0 }
    leads.forEach(l => { if (statusCounts[l.status] !== undefined) statusCounts[l.status]++ })
    setFunnelData([
      { stage: 'New', value: statusCounts.new, fill: '#7c3aed' },
      { stage: 'Contacted', value: statusCounts.contacted, fill: '#a855f7' },
      { stage: 'Qualified', value: statusCounts.qualified, fill: '#c084fc' },
      { stage: 'Lost', value: statusCounts.lost, fill: '#fca5a5' }
    ].filter(item => item.value > 0))

    // Lead sources
    const sourceMap = {}
    leads.forEach(lead => {
      const source = lead.utm_source || 'Direct'
      sourceMap[source] = (sourceMap[source] || 0) + 1
    })
    setSourceData(Object.entries(sourceMap).map(([source, count]) => ({ name: source, value: count })))

    // Top funnels by leads
    const funnelLeadCount = {}
    leads.forEach(lead => { if (lead.funnel_id) funnelLeadCount[lead.funnel_id] = (funnelLeadCount[lead.funnel_id] || 0) + 1 })
    setTopFunnels(funnels.map(f => ({ ...f, leads: funnelLeadCount[f.id] || 0 })).sort((a, b) => b.leads - a.leads).slice(0, 5))

    // Revenue over time
    const revenueByDay = {}
    (invoiceRes.data || []).forEach(inv => {
      const day = new Date(inv.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      revenueByDay[day] = (revenueByDay[day] || 0) + (Number(inv.amount) || 0)
    })
    setRevenueData(Object.entries(revenueByDay).map(([date, amount]) => ({ date, amount })))

    setStats({
      totalLeads: leads.length,
      totalFunnels: funnels.length,
      totalCourses: coursesRes.count || 0,
      conversionRate: funnels.length > 0 ? Math.min((leads.length / funnels.length) * 10, 100) : 0,
      leadsChange: 0,
      totalEmails: emailRes.count || 0,
      totalWhatsApp: whatsappRes.count || 0,
      totalRevenue
    })

    setLoading(false)
  }

  function exportReport() {
    const reportData = { generatedAt: new Date().toISOString(), dateRange, stats, leadData, funnelData, sourceData, topFunnels, revenueData }
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `thinkflow-analytics-${new Date().toISOString().split('T')[0]}.json`; a.click()
    URL.revokeObjectURL(url)
  }

  const COLORS = ['#7c3aed', '#a855f7', '#c084fc', '#e9d5ff', '#fca5a5']

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
    </div>
  )

  return (
    <SubscriptionGuard feature="analytics">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-purple-400" /> Analytics
            </h1>
            <p className="text-purple-300 text-sm mt-1">Real-time insights from your business</p>
          </div>
          <div className="flex gap-3">
            {['7d', '30d', '90d'].map(range => (
              <button key={range} onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${dateRange === range ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
            <Button onClick={exportReport} variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800">
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ThemeCard><Users className="w-5 h-5 text-blue-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalLeads}</p><p className="text-gray-400 text-xs">Total Leads</p></ThemeCard>
          <ThemeCard><Target className="w-5 h-5 text-green-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalFunnels}</p><p className="text-gray-400 text-xs">Active Funnels</p></ThemeCard>
          <ThemeCard><MousePointer className="w-5 h-5 text-amber-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalEmails + stats.totalWhatsApp}</p><p className="text-gray-400 text-xs">Messages Sent</p></ThemeCard>
          <ThemeCard><DollarSign className="w-5 h-5 text-emerald-400 mb-2" /><p className="text-2xl font-bold text-white">₹{stats.totalRevenue.toLocaleString('en-IN')}</p><p className="text-gray-400 text-xs">Revenue</p></ThemeCard>
        </div>

        {/* Lead Acquisition Chart */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-purple-400" /> Lead Acquisition</h3>
          {leadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={leadData}>
                <defs><linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} /><stop offset="95%" stopColor="#7c3aed" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">No lead data for this period</div>
          )}
        </ThemeCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lead Status */}
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><PieChartIcon className="w-4 h-4 text-purple-400" /> Lead Status</h3>
            {funnelData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={funnelData} cx="50%" cy="50%" labelLine={false} label={({ stage, percent }) => `${stage} ${(percent * 100).toFixed(0)}%`} outerRadius={90} dataKey="value">
                    {funnelData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">No leads yet</div>
            )}
          </ThemeCard>

          {/* Lead Sources */}
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Target className="w-4 h-4 text-purple-400" /> Traffic Sources</h3>
            {sourceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={90} dataKey="value">
                    {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">No source data yet</div>
            )}
          </ThemeCard>
        </div>

        {/* Revenue Chart */}
        {revenueData.length > 0 && (
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-400" /> Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#10b981', borderRadius: '8px' }} formatter={(value) => [`₹${value}`, 'Revenue']} />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ThemeCard>
        )}

        {/* Top Funnels */}
        <ThemeCard>
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Eye className="w-4 h-4 text-purple-400" /> Top Performing Funnels</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-800/50 bg-purple-900/20">
                  <th className="text-left py-3 px-4 text-sm text-purple-300">Funnel</th>
                  <th className="text-left py-3 px-4 text-sm text-purple-300">URL</th>
                  <th className="text-center py-3 px-4 text-sm text-purple-300">Leads</th>
                  <th className="text-right py-3 px-4 text-sm text-purple-300">Created</th>
                </tr>
              </thead>
              <tbody>
                {topFunnels.length > 0 ? topFunnels.map((funnel, i) => (
                  <tr key={funnel.id} className="border-b border-purple-800/30 hover:bg-purple-900/10 transition">
                    <td className="py-3 px-4 text-white text-sm font-medium">{i + 1}. {funnel.title}</td>
                    <td className="py-3 px-4 text-purple-400 text-sm">/{funnel.slug}</td>
                    <td className="py-3 px-4 text-center text-white font-bold">{funnel.leads}</td>
                    <td className="py-3 px-4 text-right text-gray-400 text-xs">{new Date(funnel.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="py-12 text-center text-gray-500">No funnels with leads yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </ThemeCard>
      </div>
    </SubscriptionGuard>
  )
}