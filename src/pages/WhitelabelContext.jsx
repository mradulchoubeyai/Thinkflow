// src/context/WhiteLabelContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

const WhiteLabelContext = createContext()

export function WhiteLabelProvider({ children }) {
  const { user } = useAuth()
  const [whitelabel, setWhitelabel] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) fetchWhiteLabel()
    else { setWhitelabel(null); setLoading(false) }
  }, [user])

  async function fetchWhiteLabel() {
    const { data } = await supabase
      .from('profiles')
      .select('whitelabel_enabled, whitelabel_logo_url, whitelabel_company_name, whitelabel_primary_color, whitelabel_domain')
      .eq('id', user?.id)
      .single()

    // Check subscription too
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('whitelabel_enabled, plan_name')
      .eq('user_id', user?.id)
      .eq('status', 'active')
      .maybeSingle()

    const isEnterprise = sub?.plan_name === 'enterprise'
    const enabled = data?.whitelabel_enabled && isEnterprise

    setWhitelabel(enabled ? {
      logo: data.whitelabel_logo_url,
      companyName: data.whitelabel_company_name,
      primaryColor: data.whitelabel_primary_color,
      domain: data.whitelabel_domain
    } : null)
    setLoading(false)
  }

  return (
    <WhiteLabelContext.Provider value={{ whitelabel, loading }}>
      {children}
    </WhiteLabelContext.Provider>
  )
}

export const useWhiteLabel = () => useContext(WhiteLabelContext)