import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'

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

  if (loading) return <div className="p-8 text-center text-gray-600">Loading funnels...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Funnels</h1>
        <Link to="/funnels/new">
          <Button className="bg-gray-800 text-white hover:bg-gray-700">Create New Funnel</Button>
        </Link>
      </div>

      {funnels.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No funnels yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {funnels.map((funnel) => (
            <div key={funnel.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition">
              <h3 className="font-semibold text-lg text-gray-800">{funnel.title}</h3>
              <p className="text-sm text-gray-500 mt-1">/{funnel.slug}</p>
              <div className="mt-4 flex gap-2">
                <Link to={`/funnels/${funnel.id}/edit`}>
                  <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-100">Edit</Button>
                </Link>
                <Link to={`/funnel/${funnel.slug}`} target="_blank">
                  <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-100">View</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}