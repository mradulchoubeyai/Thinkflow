export async function generateFunnelPage(description, style = 'modern') {
  console.log('🚀 Generating funnel via server API:', description, style)

  const response = await fetch('/api/generate-funnel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, style }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || `Server error ${response.status}`)
  }

  const data = await response.json()
  const html = data.content?.html

  if (!html || html.length < 100) {
    throw new Error('Invalid HTML returned')
  }

  return html
}