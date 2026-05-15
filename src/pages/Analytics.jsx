// src/pages/Analytics.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'
import { 
  Users, Target, Download, MousePointer, DollarSign, RefreshCw,
  BarChart3, PieChart as PieChartIcon, Activity, AlertCircle
} from 'lucide-react'
import { Button } from '../components/ui/button'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function Analytics() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateRange, setDateRange] = useState('30d')
  const [stats, setStats] = useState({
    totalLeads: 0, totalFunnels: 0, totalCourses: 0,
    totalEmails: 0, totalWhatsApp: 0, totalRevenue: 0
  })
  
  const [leadData, setLeadData] = useState([])
  const [funnelData, setFunnelData] = useState([])
  const [sourceData, setSourceData] = useState([])
  const [topFunnels, setTopFunnels] = useState([])
  const [revenueData, setRevenueData] = useState([])

  useEffect(() => { 
    if (user) fetchAnalyticsData()
    else { setLoading(false); setError('User not logged in') }
  }, [dateRange, user])

  async function fetchAnalyticsData() {
    setLoading(true)
    setError(null)
    
    try {
      const now = new Date()
      let startDate = new Date()
      if (dateRange === '7d') startDate.setDate(now.getDate() - 7)
      else if (dateRange === '30d') startDate.setDate(now.getDate() - 30)
      else if (dateRange === '90d') startDate.setDate(now.getDate() - 90)
      const startDateStr = startDate.toISOString()

      const promises = [
        supabase.from('funnels').select('id, title, slug, created_at').eq('user_id', user?.id).order('created_at', { ascending: false }),
        supabase.from('leads').select('*').eq('user_id', user?.id).gte('created_at', startDateStr),
        supabase.from('courses').select('*', { count: 'exact', head: true }).eq('user_id', user?.id),
        supabase.from('email_logs').select('*', { count: 'exact', head: true }).eq('user_id', user?.id).gte('created_at', startDateStr),
        supabase.from('whatsapp_messages').select('*', { count: 'exact', head: true }).eq('user_id', user?.id).gte('created_at', startDateStr),
        supabase.from('invoices').select('amount, created_at').eq('user_id', user?.id).eq('status', 'paid').gte('created_at', startDateStr)
      ]

      const results = await Promise.all(promises)
      
      // SAFE extraction — check if data is array
      const funnels = Array.isArray(results[0]?.data) ? results[0].data : []
      const leads = Array.isArray(results[1]?.data) ? results[1].data : []
      const coursesCount = results[2]?.count || 0
      const emailCount = results[3]?.count || 0
      const whatsappCount = results[4]?.count || 0
      const invoices = Array.isArray(results[5]?.data) ? results[5].data : []

      const totalRevenue = invoices.reduce((sum, inv) => sum + (Number(inv?.amount) || 0), 0)

      const leadsByDay = {}
      const statusCounts = { new: 0, contacted: 0, qualified: 0, lost: 0 }
      const sourceMap = {}
      const funnelLeadCount = {}
      const revenueByDay = {}

      // Safe iteration
      if (leads.length > 0) {
        leads.forEach(lead => {
          try {
            const d = lead.created_at ? new Date(lead.created_at) : new Date()
            const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            leadsByDay[day] = (leadsByDay[day] || 0) + 1
            const status = lead.status || 'new'
            if (statusCounts[status] !== undefined) statusCounts[status]++
            const source = lead.utm_source || 'Direct'
            sourceMap[source] = (sourceMap[source] || 0) + 1
            if (lead.funnel_id) funnelLeadCount[lead.funnel_id] = (funnelLeadCount[lead.funnel_id] || 0) + 1
          } catch (e) {}
        })
      }

      if (invoices.length > 0) {
        invoices.forEach(inv => {
          try {
            const d = inv.created_at ? new Date(inv.created_at) : new Date()
            const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            revenueByDay[day] = (revenueByDay[day] || 0) + (Number(inv.amount) || 0)
          } catch (e) {}
        })
      }

      setLeadData(Object.entries(leadsByDay).map(([date, count]) => ({ date, count })))
      setFunnelData(Object.entries(statusCounts).filter(([_, v]) => v > 0).map(([stage, value]) => ({ stage, value })))
      setSourceData(Object.entries(sourceMap).map(([name, value]) => ({ name, value })))
      setTopFunnels(funnels.map(f => ({ ...f, leads: funnelLeadCount[f.id] || 0 })).sort((a, b) => b.leads - a.leads).slice(0, 5))
      setRevenueData(Object.entries(revenueByDay).map(([date, amount]) => ({ date, amount })))
      setStats({
        totalLeads: leads.length,
        totalFunnels: funnels.length,
        totalCourses: coursesCount,
        totalEmails: emailCount,
        totalWhatsApp: whatsappCount,
        totalRevenue
      })
    } catch (err) {
      console.error('Analytics error:', err)
      setError(err.message || 'Something went wrong')
    }
    setLoading(false)
  }

  function exportReport() {
    const report = { generatedAt: new Date().toISOString(), dateRange, stats, leadData, funnelData, sourceData, topFunnels, revenueData }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `thinkflow-analytics-${new Date().toISOString().split('T')[0]}.json`; a.click()
    URL.revokeObjectURL(url)
  }

  const COLORS = ['#7c3aed', '#a855f7', '#c084fc', '#e9d5ff', '#fca5a5']

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <RefreshCw className="w-10 h-10 text-purple-400 animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Loading analytics...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="text-red-400 font-medium">Failed to load analytics</p>
        <p className="text-gray-500 text-sm mt-1">{error}</p>
        <Button onClick={fetchAnalyticsData} className="mt-4 bg-purple-600 text-white">Retry</Button>
      </div>
    </div>
  )

  return (
    <SubscriptionGuard feature="analytics">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2"><BarChart3 className="w-6 h-6 text-purple-400" /> Analytics</h1>
            <p className="text-purple-300 text-sm mt-1">Real-time insights from your business</p>
          </div>
          <div className="flex gap-2">
            {['7d', '30d', '90d'].map(range => (
              <button key={range} onClick={() => setDateRange(range)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${dateRange === range ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                {range === '7d' ? '7D' : range === '30d' ? '30D' : '90D'}
              </button>
            ))}
            <Button onClick={exportReport} variant="outline" className="border-purple-600 text-purple-300 hover:bg-purple-800"><Download className="w-4 h-4 mr-1" /> Export</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ThemeCard><Users className="w-5 h-5 text-blue-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalLeads}</p><p className="text-gray-400 text-xs">Total Leads</p></ThemeCard>
          <ThemeCard><Target className="w-5 h-5 text-green-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalFunnels}</p><p className="text-gray-400 text-xs">Active Funnels</p></ThemeCard>
          <ThemeCard><MousePointer className="w-5 h-5 text-amber-400 mb-2" /><p className="text-2xl font-bold text-white">{stats.totalEmails + stats.totalWhatsApp}</p><p className="text-gray-400 text-xs">Messages Sent</p></ThemeCard>
          <ThemeCard><DollarSign className="w-5 h-5 text-emerald-400 mb-2" /><p className="text-2xl font-bold text-white">₹{stats.totalRevenue.toLocaleString('en-IN')}</p><p className="text-gray-400 text-xs">Revenue</p></ThemeCard>
        </div>

        <ThemeCard>
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-purple-400" /> Lead Acquisition</h3>
          {leadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={leadData}>
                <defs><linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} /><stop offset="95%" stopColor="#7c3aed" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="text-center py-12 text-gray-500">No lead data yet</div>}
        </ThemeCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><PieChartIcon className="w-4 h-4 text-purple-400" /> Lead Status</h3>
            {funnelData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={funnelData} cx="50%" cy="50%" labelLine={false} label={({ stage, percent }) => `${stage} ${(percent * 100).toFixed(0)}%`} outerRadius={90} dataKey="value">
                    {funnelData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-center py-12 text-gray-500">No leads yet</div>}
          </ThemeCard>
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Target className="w-4 h-4 text-purple-400" /> Traffic Sources</h3>
            {sourceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={90} dataKey="value">
                    {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#7c3aed', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-center py-12 text-gray-500">No source data yet</div>}
          </ThemeCard>
        </div>

        {revenueData.length > 0 && (
          <ThemeCard>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-400" /> Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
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

        <ThemeCard>
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-purple-400" /> Top Funnels</h3>
          {topFunnels.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-purple-800/50 bg-purple-900/20"><th className="text-left py-3 px-4 text-sm text-purple-300">Funnel</th><th className="text-left py-3 px-4 text-sm text-purple-300">URL</th><th className="text-center py-3 px-4 text-sm text-purple-300">Leads</th></tr></thead>
                <tbody>{topFunnels.map((f, i) => <tr key={f.id} className="border-b border-purple-800/30"><td className="py-3 px-4 text-white text-sm">{i+1}. {f.title}</td><td className="py-3 px-4 text-purple-400 text-sm">/{f.slug}</td><td className="py-3 px-4 text-center text-white font-bold">{f.leads}</td></tr>)}</tbody>
              </table>
            </div>
          ) : <div className="text-center py-8 text-gray-500">No funnels with leads yet</div>}
        </ThemeCard>
      </div>
    </SubscriptionGuard>
  )
}