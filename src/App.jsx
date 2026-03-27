import { useState } from 'react'

const CONTENT_TYPES = [
  { value: 'webinar', label: 'Webinar Transcript' },
  { value: 'blog', label: 'Blog Post' },
  { value: 'article', label: 'Article' },
  { value: 'podcast', label: 'Podcast Notes' },
]

const TABS = [
  { id: 'linkedin', label: 'LinkedIn Posts' },
  { id: 'newsletter', label: 'Newsletter Draft' },
  { id: 'outline', label: 'Article Outline' },
  { id: 'quotes', label: 'Key Quotes' },
  { id: 'summary', label: 'Executive Summary' },
]

function buildPrompt(content, contentType) {
  return `You are a professional content strategist. I will give you a ${contentType} and you will generate a complete content repurposing package.

INPUT CONTENT:
${content}

Generate ALL of the following sections. Use the exact section headers shown. Be specific, substantive, and directly based on the input content — do not be generic.

---LINKEDIN POSTS---
Write 5 LinkedIn posts. Each post must be 150-250 words. Each post needs: a strong opening hook (first line), 3-4 paragraphs of value, and a clear call to action. Number them Post 1 through Post 5. Vary the angles: thought leadership, tactical advice, story-based, data-driven, and contrarian.

---NEWSLETTER DRAFT---
Write a 500-word email newsletter summarizing the key insights from this content. Use a compelling subject line, a personal opening, 3-4 key insights with brief explanations, and a closing CTA. Format it as ready-to-send copy.

---ARTICLE OUTLINE---
Write a structured blog article outline with a title, introduction description, 4-5 H2 sections each with 3-4 H3 sub-points and bullet point descriptions. Include a conclusion section. Make it comprehensive enough to write a 2000-word article.

---KEY QUOTES---
Extract or craft 10 quotable one-liners from this content. Each quote should be tweetable (under 280 characters), insight-packed, and standalone. Number them 1-10.

---EXECUTIVE SUMMARY---
Write a 3-paragraph executive summary: Paragraph 1 - the core problem or opportunity. Paragraph 2 - the key insights or solutions. Paragraph 3 - recommended actions. Tone: direct, senior-level, no fluff.`
}

function parseOutput(raw) {
  const sections = {}
  const markers = {
    linkedin: '---LINKEDIN POSTS---',
    newsletter: '---NEWSLETTER DRAFT---',
    outline: '---ARTICLE OUTLINE---',
    quotes: '---KEY QUOTES---',
    summary: '---EXECUTIVE SUMMARY---',
  }
  const keys = Object.keys(markers)
  keys.forEach((key, i) => {
    const start = raw.indexOf(markers[key])
    const end = i < keys.length - 1 ? raw.indexOf(markers[keys[i + 1]]) : raw.length
    if (start !== -1) {
      sections[key] = raw.slice(start + markers[key].length, end).trim()
    }
  })
  return sections
}

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('anthropic_key') || '')
  const [showSettings, setShowSettings] = useState(false)
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState('webinar')
  const [loading, setLoading] = useState(false)
  const [output, setOutput] = useState(null)
  const [activeTab, setActiveTab] = useState('linkedin')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const saveKey = (k) => {
    setApiKey(k)
    localStorage.setItem('anthropic_key', k)
  }

  const generate = async () => {
    if (!apiKey) { setShowSettings(true); setError('Enter your Anthropic API key in Settings first.'); return }
    if (!content.trim()) { setError('Paste your content above.'); return }
    setError('')
    setLoading(true)
    setOutput(null)
    try {
      const typeLabel = CONTENT_TYPES.find(t => t.value === contentType)?.label || contentType
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
          'anthropic-dangerous-allow-browser': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 8000,
          messages: [{ role: 'user', content: buildPrompt(content, typeLabel) }],
        }),
      })
      if (!resp.ok) {
        const err = await resp.json()
        throw new Error(err.error?.message || `API error ${resp.status}`)
      }
      const data = await resp.json()
      const raw = data.content?.[0]?.text || ''
      setOutput(parseOutput(raw))
      setActiveTab('linkedin')
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }

  const copyTab = () => {
    const text = output?.[activeTab] || ''
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Content Repurposer</h1>
          <p className="text-sm text-gray-400">Turn any content into a full distribution package</p>
        </div>
        <button onClick={() => setShowSettings(!showSettings)}
          className="text-sm text-gray-400 hover:text-white border border-gray-700 px-3 py-1.5 rounded-md transition-colors">
          ⚙ Settings
        </button>
      </header>

      {/* Settings panel */}
      {showSettings && (
        <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
          <label className="block text-sm font-medium text-gray-300 mb-1">Anthropic API Key</label>
          <div className="flex gap-3">
            <input type="password" value={apiKey} onChange={e => saveKey(e.target.value)}
              placeholder="sk-ant-..." className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500" />
            <button onClick={() => setShowSettings(false)}
              className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition-colors">Save</button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Stored in localStorage. Never sent anywhere except Anthropic.</p>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Input section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-300">Paste your transcript, article, or content here</label>
            <select value={contentType} onChange={e => setContentType(e.target.value)}
              className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:border-indigo-500">
              {CONTENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={10}
            placeholder="Paste your webinar transcript, blog post, article, or any text content here..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 resize-y font-mono" />
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-500">{content.length.toLocaleString()} characters</span>
            <button onClick={generate} disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Generating...
                </span>
              ) : 'Generate Content Package'}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        </div>

        {/* Output section */}
        {output && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-800 px-4">
              <div className="flex">
                {TABS.map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
              <button onClick={copyTab}
                className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-md transition-colors">
                {copied ? '✓ Copied' : 'Copy to Clipboard'}
              </button>
            </div>
            <div className="p-6">
              <pre className="whitespace-pre-wrap text-sm text-gray-300 font-sans leading-relaxed">
                {output[activeTab] || 'No content for this section.'}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
