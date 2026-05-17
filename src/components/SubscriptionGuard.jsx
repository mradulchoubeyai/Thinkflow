// src/components/SubscriptionGuard.jsx
import { useAuth } from '../context/AuthContext'

// 🔑 Admin emails
const ADMIN_EMAILS = ['mradulchoubey18@gmail.com', 'admin@thinkora.com']

export default function SubscriptionGuard({ children }) {
  const { user } = useAuth()

  // Admin sees everything
  if (user && ADMIN_EMAILS.includes(user.email)) {
    return <>{children}</>
  }

  // All other users also see everything for now
  return <>{children}</>
}