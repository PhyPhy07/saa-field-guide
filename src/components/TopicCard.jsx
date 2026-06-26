import { useState } from 'react'
import StatusSticker from './StatusSticker'
import { makeItemKey } from '../utils/starredItems'

export default function TopicCard({ topic, color, status, onCycleStatus, isStarred, onToggleStar }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <article className={`topic-card topic-card--${color} ${status === 'weak' ? 'is-weak' : ''}`}>
      <div className="topic-card-top">
        <button className="topic-card-title-btn" onClick={() => setExpanded((e) => !e)}>
          <span className="topic-card-chevron">{expanded ? '▾' : '▸'}</span>
          <h3>{topic.title}</h3>
        </button>
        <StatusSticker status={status} onClick={onCycleStatus} />
      </div>

      <p className="topic-card-summary">{topic.summary}</p>

      {expanded && (
        <div className="topic-card-body">
          <ul className="topic-points">
            {topic.points.map((point, i) => {
              const key = makeItemKey(topic.id, 'point', i)
              const starred = isStarred(key)
              return (
                <li key={i} className={starred ? 'is-starred' : ''}>
                  <button
                    type="button"
                    className={`item-star-btn ${starred ? 'item-star-btn--active' : ''}`}
                    onClick={() => onToggleStar(key)}
                    title={starred ? 'Remove from key items' : 'Add to key items'}
                    aria-label={starred ? 'Remove from key items' : 'Add to key items'}
                  >
                    {starred ? '★' : '☆'}
                  </button>
                  <span>{point}</span>
                </li>
              )
            })}
          </ul>

          {topic.gotchas && topic.gotchas.length > 0 && (
            <div className="topic-gotchas">
              <span className="topic-gotchas-label">⚠️ exam gotchas</span>
              <ul>
                {topic.gotchas.map((g, i) => {
                  const key = makeItemKey(topic.id, 'gotcha', i)
                  const starred = isStarred(key)
                  return (
                    <li key={i} className={starred ? 'is-starred' : ''}>
                      <button
                        type="button"
                        className={`item-star-btn ${starred ? 'item-star-btn--active' : ''}`}
                        onClick={() => onToggleStar(key)}
                        title={starred ? 'Remove from key items' : 'Add to key items'}
                        aria-label={starred ? 'Remove from key items' : 'Add to key items'}
                      >
                        {starred ? '★' : '☆'}
                      </button>
                      <span>{g}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {!expanded && (
        <button className="topic-card-expand-hint" onClick={() => setExpanded(true)}>
          + show details
        </button>
      )}
    </article>
  )
}
