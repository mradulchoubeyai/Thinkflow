export default function Info() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">How to Use Thinkora – Simple Guide</h1>
      
      <div className="space-y-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">📊 Funnels</h2>
          <p className="text-gray-600">Create sales funnels – landing pages that capture leads. Go to <strong>Funnels</strong> → <strong>Create New Funnel</strong>. Give it a title and a slug (e.g., "summer-sale"). Then click Edit to add content in JSON format. Publish and share the public link.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">👥 Leads</h2>
          <p className="text-gray-600">All people who submit forms on your funnels appear in <strong>Leads</strong>. You can tag them, change status (New, Contacted, Qualified, Lost), add notes, and send WhatsApp messages directly.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">✉️ Email Marketing</h2>
          <p className="text-gray-600">Create <strong>Email Templates</strong> (HTML supported). Then go to <strong>Email Campaigns</strong>, select a template or write custom content, choose leads, and send. All emails are logged.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">💬 WhatsApp Automation</h2>
          <p className="text-gray-600">Create <strong>WhatsApp Templates</strong> (use {{name}} for lead name). In the lead detail view, select a template or type a custom message and send. Messages are saved in the database (real WhatsApp API can be added later).</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">📸 Instagram Integration</h2>
          <p className="text-gray-600">Connect your Instagram account (mock for now). Create message templates and send DMs to leads. Works similarly to WhatsApp.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">🎓 Courses (LMS)</h2>
          <p className="text-gray-600">Create courses, add lessons (video or text), and publish. Users can enroll and track progress. Each course has a public view for students.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">📈 Analytics Dashboard</h2>
          <p className="text-gray-600">View revenue, leads, orders, and conversion rates. Filter by date range and export reports (JSON). Charts help you track performance.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">👥 Team Management</h2>
          <p className="text-gray-600">Invite team members by email. Assign roles: Viewer (view only), Editor (edit funnels/leads), Admin (full control). Members can accept invites and collaborate.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">🌐 White‑Label Domain</h2>
          <p className="text-gray-600">In funnel editor, add a custom domain (e.g., offers.yourbrand.com). Verify it (automatically set) and point your DNS to our server. The funnel will be served under your domain.</p>
        </div>
        
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">💬 Global Chat</h2>
          <p className="text-gray-600">All logged‑in users can chat in real time via the floating chat bubble (bottom‑right). Messages never expire – use it for team collaboration.</p>
        </div>
      </div>
    </div>
  )
}