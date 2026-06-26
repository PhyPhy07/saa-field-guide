import { useState, useMemo } from 'react'
import { DOMAINS, COMPARISONS, getAllTopics } from './data/domains'
import { useProgress } from './hooks/useProgress'
import { useStarredItems } from './hooks/useStarredItems'
import TopicCard from './components/TopicCard'
import ComparisonCard from './components/ComparisonCard'
import KeyItemsView from './components/KeyItemsView'
import ProgressDial from './components/ProgressDial'
import './App.css'

const ALL_TOPIC_IDS = getAllTopics().map((t) => t.id)

function App() {
  const [activeDomain, setActiveDomain] = useState('all')
  const [view, setView] = useState('topics') // 'topics' | 'comparisons' | 'key-items'
  const [filterStatus, setFilterStatus] = useState('all')
  const { getStatus, cycleStatus, stats, resetAll } = useProgress()
  const { starred, toggleStar, isStarred, starCount } = useStarredItems()

  const overallStats = useMemo(() => stats(ALL_TOPIC_IDS), [stats])

  const visibleDomains = useMemo(() => {
    if (activeDomain === 'all') return DOMAINS
    return DOMAINS.filter((d) => d.id === activeDomain)
  }, [activeDomain])

  const visibleComparisons = useMemo(() => {
    if (activeDomain === 'all') return COMPARISONS
    return COMPARISONS.filter((c) => c.domainId === activeDomain)
  }, [activeDomain])

  const matchesFilter = (topicId) => {
    if (filterStatus === 'all') return true
    return getStatus(topicId) === filterStatus
  }

  return (
    <div className="app">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-stars" aria-hidden="true" />

      <header className="header">
        <div className="header-inner">
          <div className="title-block">
            <span className="eyebrow">⚡ cert prep terminal ⚡</span>
            <h1 className="title">
              <span className="title-line1">SOLUTIONS ARCHITECT</span>
              <span className="title-line2">field guide.exe</span>
            </h1>
            <p className="subtitle">SAA-C03 // the comparisons that actually trip people up</p>
          </div>
          <ProgressDial stats={overallStats} total={ALL_TOPIC_IDS.length} />
        </div>
      </header>

      <nav className="domain-nav">
        <button
          className={`domain-pill domain-pill--all ${activeDomain === 'all' ? 'active' : ''}`}
          onClick={() => setActiveDomain('all')}
        >
          ✦ all domains
        </button>
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            className={`domain-pill domain-pill--${d.color} ${activeDomain === d.id ? 'active' : ''}`}
            onClick={() => setActiveDomain(d.id)}
          >
            {d.name}
            <span className="domain-pill-weight">{d.weight}%</span>
          </button>
        ))}
      </nav>

      <div className="toolbar">
        <div className="view-toggle">
          <button className={view === 'topics' ? 'active' : ''} onClick={() => setView('topics')}>
            📋 topics
          </button>
          <button className={view === 'comparisons' ? 'active' : ''} onClick={() => setView('comparisons')}>
            ⚔️ vs. mode
          </button>
          <button className={view === 'key-items' ? 'active' : ''} onClick={() => setView('key-items')}>
            ⭐ KEY ITEMS{starCount > 0 ? ` (${starCount})` : ''}
          </button>
        </div>

        {view === 'topics' && (
          <div className="filter-row">
            <span className="filter-label">show:</span>
            {['all', 'unseen', 'reviewed', 'weak'].map((s) => (
              <button
                key={s}
                className={`filter-chip filter-chip--${s} ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <button
          className="reset-btn"
          onClick={() => {
            if (confirm('Reset all progress stickers? This cannot be undone.')) resetAll()
          }}
        >
          ↺ reset progress
        </button>
      </div>

      <main className="main">
        {view === 'topics' &&
          visibleDomains.map((domain) => {
            const domainTopics = domain.topics.filter((t) => matchesFilter(t.id))
            if (domainTopics.length === 0) return null
            return (
              <section key={domain.id} className={`domain-lane domain-lane--${domain.color}`}>
                <div className="domain-lane-header">
                  <h2>{domain.name}</h2>
                  <p>{domain.blurb}</p>
                </div>
                <div className="topic-grid">
                  {domainTopics.map((topic) => (
                    <TopicCard
                      key={topic.id}
                      topic={topic}
                      color={domain.color}
                      status={getStatus(topic.id)}
                      onCycleStatus={() => cycleStatus(topic.id)}
                      isStarred={isStarred}
                      onToggleStar={toggleStar}
                    />
                  ))}
                </div>
              </section>
            )
          })}

        {view === 'key-items' && (
          <KeyItemsView starred={starred} onToggleStar={toggleStar} activeDomain={activeDomain} />
        )}

        {view === 'comparisons' && (
          <section className="comparisons-section">
            <div className="domain-lane-header">
              <h2>head-to-head</h2>
              <p>the decisions the exam actually wants you to make</p>
            </div>
            <div className="comparison-grid">
              {visibleComparisons.map((c) => (
                <ComparisonCard key={c.id} comparison={c} />
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>tap a card's sticker to cycle: unseen → reviewed → weak. star bullets inside a topic to pin them in KEY ITEMS. saved locally, just for you.</p>
      </footer>
    </div>
  )
}

export default App
