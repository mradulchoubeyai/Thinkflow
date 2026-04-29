export default function Settings() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Settings</h1>
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-2">Profile</h2>
          <p className="text-gray-600">Account settings coming soon</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-2">Integrations</h2>
          <p className="text-gray-600">Manage connected services</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-2">Billing</h2>
          <p className="text-gray-600">Subscription management coming soon</p>
        </div>
      </div>
    </div>
  )
}