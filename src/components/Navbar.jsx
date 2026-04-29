import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '@/components/ui/button'

export default function Navbar() {
  const { user, signOut } = useAuth()

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold text-blue-600">
              AutoFunnel
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">
                  {user.email}
                </span>
                <Button onClick={signOut} variant="outline">
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline">Sign In</Button>
                </Link>
                <Link to="/signup">
                  <Button>Get Started</Button>
                </Link>
                <Link to="/leads" className="hover:text-gray-300">
                Leads
               </Link>
               <Link to="/email-templates" className="hover:text-gray-300">Email Templates
               </Link>
               <Link to="/email-campaigns" className="hover:text-gray-300">Email Campaigns
               </Link>
               <Link to="/" className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
               Home
               </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
