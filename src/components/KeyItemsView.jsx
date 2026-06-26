import { useMemo } from 'react'
import { resolveStarredItems } from '../utils/starredItems'

export default function KeyItemsView({ starred, onToggleStar, activeDomain }) {
  const items = useMemo(() => resolveStarredItems(starred), [starred])

  const visibleItems = useMemo(() => {
    if (activeDomain === 'all') return items
    return items.filter((item) => item.domainId === activeDomain)
  }, [items, activeDomain])

  const grouped = useMemo(() => {
    const map = new Map()
    for (const item of visibleItems) {
      if (!map.has(item.domainId)) {
        map.set(item.domainId, {
          domainName: item.domainName,
          domainColor: item.domainColor,
          topics: new Map(),
        })
      }
      const domainGroup = map.get(item.domainId)
      if (!domainGroup.topics.has(item.topicId)) {
        domainGroup.topics.set(item.topicId, { title: item.topicTitle, items: [] })
      }
      domainGroup.topics.get(item.topicId).items.push(item)
    }
    return map
  }, [visibleItems])

  if (visibleItems.length === 0) {
    return (
      <section className="key-items-section key-items-section--empty">
        <div className="domain-lane-header">
          <h2>KEY ITEMS</h2>
          <p>
            {items.length === 0
              ? 'Star any bullet or gotcha inside a topic to pin it here for quick review.'
              : 'No starred items in this domain yet — try “all domains” or star something new.'}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="key-items-section">
      <div className="domain-lane-header">
        <h2>KEY ITEMS</h2>
        <p>{visibleItems.length} pinned {visibleItems.length === 1 ? 'item' : 'items'} for quick review</p>
      </div>

      {[...grouped.entries()].map(([domainId, domainGroup]) => (
        <section key={domainId} className={`domain-lane domain-lane--${domainGroup.domainColor}`}>
          <div className="domain-lane-header domain-lane-header--compact">
            <h3>{domainGroup.domainName}</h3>
          </div>
          <div className="key-items-grid">
            {[...domainGroup.topics.values()].map((topicGroup) => (
              <article key={topicGroup.title} className={`key-items-card key-items-card--${domainGroup.domainColor}`}>
                <h4>{topicGroup.title}</h4>
                <ul className="key-items-list">
                  {topicGroup.items.map((item) => (
                    <li key={item.key} className={`key-items-row key-items-row--${item.type}`}>
                      <button
                        type="button"
                        className="item-star-btn item-star-btn--active"
                        onClick={() => onToggleStar(item.key)}
                        title="Remove from key items"
                        aria-label="Remove from key items"
                      >
                        ★
                      </button>
                      <div className="key-items-content">
                        <span className="key-items-type">{item.type === 'gotcha' ? '⚠️ gotcha' : '▸ point'}</span>
                        <p>{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  )
}
