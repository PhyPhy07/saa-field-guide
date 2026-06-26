export default function ProgressDial({ stats, total }) {
  const reviewedPct = total > 0 ? Math.round(((stats.reviewed + stats.weak) / total) * 100) : 0
  const circumference = 2 * Math.PI * 52
  const offset = circumference - (reviewedPct / 100) * circumference

  return (
    <div className="progress-dial">
      <svg viewBox="0 0 120 120" className="progress-dial-svg">
        <defs>
          <linearGradient id="holo-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff2ec4" />
            <stop offset="35%" stopColor="#a64dff" />
            <stop offset="65%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#baff29" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="52" className="progress-dial-track" />
        <circle
          cx="60"
          cy="60"
          r="52"
          className="progress-dial-fill"
          stroke="url(#holo-ring)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="progress-dial-center">
        <span className="progress-dial-pct">{reviewedPct}%</span>
        <span className="progress-dial-caption">covered</span>
      </div>
      <div className="progress-dial-legend">
        <span className="legend-item legend-item--reviewed">✅ {stats.reviewed}</span>
        <span className="legend-item legend-item--weak">🔥 {stats.weak}</span>
        <span className="legend-item legend-item--unseen">⭐ {stats.unseen}</span>
      </div>
    </div>
  )
}
