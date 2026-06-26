export default function ComparisonCard({ comparison }) {
  return (
    <article className="comparison-card">
      <h3 className="comparison-title">{comparison.title}</h3>

      <div className="comparison-vs">
        <div className="comparison-side comparison-side--left">
          <h4>{comparison.left.name}</h4>
          <ul>
            {comparison.left.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="comparison-bolt" aria-hidden="true">
          ⚡
        </div>

        <div className="comparison-side comparison-side--right">
          <h4>{comparison.right.name}</h4>
          <ul>
            {comparison.right.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="comparison-verdict">
        <span className="comparison-verdict-label">✨ the call</span>
        <p>{comparison.verdict}</p>
      </div>
    </article>
  )
}
