const STATUS_CONFIG = {
  unseen: { label: 'unseen', emoji: '⭐', className: 'sticker--unseen' },
  reviewed: { label: 'reviewed', emoji: '✅', className: 'sticker--reviewed' },
  weak: { label: 'weak spot', emoji: '🔥', className: 'sticker--weak' },
}

export default function StatusSticker({ status, onClick }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.unseen

  return (
    <button
      type="button"
      className={`sticker ${config.className}`}
      onClick={onClick}
      title="Tap to cycle: unseen → reviewed → weak spot"
    >
      <span className="sticker-shine" aria-hidden="true" />
      <span className="sticker-emoji">{config.emoji}</span>
      <span className="sticker-label">{config.label}</span>
    </button>
  )
}
