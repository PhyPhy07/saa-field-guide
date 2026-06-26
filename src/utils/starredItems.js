import { DOMAINS } from '../data/domains'

export function makeItemKey(topicId, type, index) {
  return `${topicId}::${type}::${index}`
}

export function resolveStarredItems(starredSet) {
  const items = []

  for (const key of starredSet) {
    const [topicId, type, indexStr] = key.split('::')
    const index = Number(indexStr)
    if (!topicId || (type !== 'point' && type !== 'gotcha') || Number.isNaN(index)) continue

    for (const domain of DOMAINS) {
      const topic = domain.topics.find((t) => t.id === topicId)
      if (!topic) continue

      const text = type === 'gotcha' ? topic.gotchas?.[index] : topic.points[index]
      if (!text) break

      items.push({
        key,
        topicId,
        topicTitle: topic.title,
        domainId: domain.id,
        domainName: domain.name,
        domainColor: domain.color,
        type,
        text,
      })
      break
    }
  }

  return items.sort((a, b) => {
    const domainOrder = DOMAINS.findIndex((d) => d.id === a.domainId) - DOMAINS.findIndex((d) => d.id === b.domainId)
    if (domainOrder !== 0) return domainOrder
    if (a.topicTitle !== b.topicTitle) return a.topicTitle.localeCompare(b.topicTitle)
    if (a.type !== b.type) return a.type === 'point' ? -1 : 1
    return 0
  })
}
