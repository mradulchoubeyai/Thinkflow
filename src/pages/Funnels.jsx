import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'
import ThemeCard from '../components/ui/ThemeCard'
import SubscriptionGuard from '../components/SubscriptionGuard'

export default function Funnels() {
  const [funnels, setFunnels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFunnels()
  }, [])

  async function fetchFunnels() {
    const { data, error } = await supabase
      .from('funnels')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setFunnels(data)
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-center text-purple-300">Loading funnels...</div>

  return (
    <SubscriptionGuard feature="funnels">
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">My Funnels</h1>
          <Link to="/funnels/new">
            <Button className="bg-purple-600 text-white hover:bg-purple-700">Create New Funnel</Button>
          </Link>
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
                  {/* Simple Editor - Like Word/Google Docs (For everyone) */}
                  <Link to={`/funnels/${funnel.id}/simple-edit`}>
                    <Button variant="outline" size="sm" className="border-purple-600 text-purple-300 hover:bg-purple-800">
                      ✏️ Edit Page
                    </Button>
                  </Link>
                  
                  {/* Advanced Blocks Builder - For power users */}
                  <Link to={`/funnels/${funnel.id}/visual-edit`}>
                    <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                      🧩 Blocks
                    </Button>
                  </Link>
                  
                  {/* JSON Editor - For developers */}
                  <Link to={`/funnels/${funnel.id}/edit`}>
                    <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                      {'</>'} JSON
                    </Button>
                  </Link>
                  
                  {/* View Published Button */}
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