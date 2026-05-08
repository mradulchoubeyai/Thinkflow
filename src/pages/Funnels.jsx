import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard, { canAddMore } from '../components/SubscriptionGuard'

export default function Funnels() {
  const [funnels, setFunnels] = useState([])
  const [loading, setLoading] = useState(true)
  const [canCreate, setCanCreate] = useState(true)
  const [limitMessage, setLimitMessage] = useState('')

  useEffect(() => {
    fetchFunnels()
    checkCreateLimit()
  }, [])

  async function fetchFunnels() {
    const { data, error } = await supabase
      .from('funnels')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setFunnels(data)
    setLoading(false)
  }

  async function checkCreateLimit() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    const { data: subData } = await supabase
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
    
    const planName = subData?.plan_name || 'free'
    const limits = {
      free: 1,
      starter: 5,
      professional: 50,
      enterprise: Infinity
    }
    const limit = limits[planName]
    
    const { count } = await supabase
      .from('funnels')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    
    if ((count || 0) >= limit) {
      setCanCreate(false)
      setLimitMessage(`You've reached your funnel limit (${limit}). Upgrade to create more funnels.`)
    } else {
      setCanCreate(true)
    }
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading funnels...</div>

  return (
    <SubscriptionGuard feature="funnels">
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">My Funnels</h1>
          {canCreate ? (
            <Link to="/funnels/new">
              <Button className="bg-purple-600 text-white hover:bg-purple-700">Create New Funnel</Button>
            </Link>
          ) : (
            <div className="text-yellow-400 text-sm bg-yellow-900/30 px-4 py-2 rounded-lg">
              {limitMessage}
            </div>
          )}
        </div>

        {funnels.length === 0 ? (
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-12 text-center">
            <p className="text-purple-300">No funnels yet. Create your first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {funnels.map((funnel) => (
              <ThemeCard key={funnel.id}>
                <h3 className="font-semibold text-lg text-white">{funnel.title}</h3>
                <p className="text-sm text-purple-300 mt-1">/{funnel.slug}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to={`/funnels/${funnel.id}/simple-edit`}>
                    <Button variant="outline" size="sm" className="border-purple-600 text-purple-300 hover:bg-purple-800">
                      ✏️ Edit Page
                    </Button>
                  </Link>
                  <Link to={`/funnels/${funnel.id}/visual-edit`}>
                    <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                      🧩 Blocks
                    </Button>
                  </Link>
                  <Link to={`/funnels/${funnel.id}/edit`}>
                    <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                      {'</>'} JSON
                    </Button>
                  </Link>
                  <Link to={`/funnel/${funnel.slug}`} target="_blank">
                    <Button variant="outline" size="sm" className="border-purple-600 text-purple-300 hover:bg-purple-800">
                      👁️ View
                    </Button>
                  </Link>
                </div>
              </ThemeCard>
            ))}
          </div>
        )}
      </div>
    </SubscriptionGuard>
  )
}