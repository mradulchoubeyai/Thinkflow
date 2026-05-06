import ThemeCard from "../components/ui/ThemeCard"

export default function Settings() {
  const settingsSections = [
    {
      title: 'Profile',
      description: 'Manage your personal information and account preferences',
      icon: '👤',
      comingSoon: true
    },
    {
      title: 'Integrations',
      description: 'Connect third-party services like Stripe, Mailjet, and more',
      icon: '🔌',
      comingSoon: true
    },
    {
      title: 'Billing',
      description: 'Manage your subscription, invoices, and payment methods',
      icon: '💳',
      comingSoon: true
    },
    {
      title: 'Team Settings',
      description: 'Manage team permissions and member roles',
      icon: '👥',
      comingSoon: true
    },
    {
      title: 'API Keys',
      description: 'Generate API keys for accessing Thinkora programmatically',
      icon: '🔑',
      comingSoon: true
    }
  ]

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-purple-300 mt-1">Manage your account and application settings</p>
      </div>
      
      <div className="space-y-4">
        {settingsSections.map((section, index) => (
          <ThemeCard key={index}>
            <div className="flex items-start gap-4">
              <div className="text-3xl">{section.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-white text-lg">{section.title}</h2>
                  {section.comingSoon && (
                    <span className="text-xs bg-purple-800/50 text-purple-300 px-2 py-1 rounded-full">Coming Soon</span>
                  )}
                </div>
                <p className="text-purple-300 mt-1">{section.description}</p>
              </div>
            </div>
          </ThemeCard>
        ))}
      </div>
    </div>
  )
}