import ThemeCard from '../components/ui/ThemeCard'

export default function Info() {
  const sections = [
    {
      icon: '📊',
      title: 'Funnels',
      description: 'Create sales funnels – landing pages that capture leads. Go to <strong>Funnels</strong> → <strong>Create New Funnel</strong>. Give it a title and a slug (e.g., "summer-sale"). Then click Edit to add content in JSON format. Publish and share the public link.'
    },
    {
      icon: '👥',
      title: 'Leads',
      description: 'All people who submit forms on your funnels appear in <strong>Leads</strong>. You can tag them, change status (New, Contacted, Qualified, Lost), add notes, and send WhatsApp messages directly.'
    },
    {
      icon: '✉️',
      title: 'Email Marketing',
      description: 'Create <strong>Email Templates</strong> (HTML supported). Then go to <strong>Email Campaigns</strong>, select a template or write custom content, choose leads, and send. All emails are logged.'
    },
    {
      icon: '💬',
      title: 'WhatsApp Automation',
      description: 'Create <strong>WhatsApp Templates</strong> (use {{name}} for lead name). In the lead detail view, select a template or type a custom message and send. Messages are saved in the database (real WhatsApp API can be added later).'
    },
    {
      icon: '📸',
      title: 'Instagram Integration',
      description: 'Connect your Instagram account (mock for now). Create message templates and send DMs to leads. Works similarly to WhatsApp.'
    },
    {
      icon: '🎓',
      title: 'Courses (LMS)',
      description: 'Create courses, add lessons (video or text), and publish. Users can enroll and track progress. Each course has a public view for students.'
    },
    {
      icon: '📈',
      title: 'Analytics Dashboard',
      description: 'View revenue, leads, orders, and conversion rates. Filter by date range and export reports (JSON). Charts help you track performance.'
    },
    {
      icon: '👥',
      title: 'Team Management',
      description: 'Invite team members by email. Assign roles: Viewer (view only), Editor (edit funnels/leads), Admin (full control). Members can accept invites and collaborate.'
    },
    {
      icon: '🌐',
      title: 'White‑Label Domain',
      description: 'In funnel editor, add a custom domain (e.g., offers.yourbrand.com). Verify it (automatically set) and point your DNS to our server. The funnel will be served under your domain.'
    },
    {
      icon: '💬',
      title: 'Global Chat',
      description: 'All logged‑in users can chat in real time via the floating chat bubble (bottom‑right). Messages never expire – use it for team collaboration.'
    }
  ]

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold text-white mb-6">How to Use Thinkora – Simple Guide</h1>
      
      <div className="space-y-6">
        {sections.map((section, index) => (
          <ThemeCard key={index}>
            <h2 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
              <span className="text-2xl">{section.icon}</span> {section.title}
            </h2>
            <p className="text-purple-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: section.description }} />
          </ThemeCard>
        ))}
      </div>
    </div>
  )
}