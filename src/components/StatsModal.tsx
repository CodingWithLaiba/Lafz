import type { Stats } from '../utils/stats'

interface Props {
  stats: Stats
  streak: number
  onClose: () => void
  onShare?: () => void
}

export default function StatsModal({ stats, streak, onClose, onShare }: Props) {
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0
  const max = Math.max(1, ...stats.distribution)
  const items = [
    { label: 'کھیل', value: stats.played },
    { label: 'جیت %', value: winPct },
    { label: 'موجودہ سلسلہ', value: streak },
    { label: 'بہترین سلسلہ', value: stats.maxStreak },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="animate-rise w-full max-w-sm rounded-3xl border border-white/10 bg-[#14172b] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-urdu text-2xl leading-loose text-[#e9b44c]">اعداد و شمار</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          {items.map((it) => (
            <div key={it.label}>
              <div className="text-3xl font-bold">{it.value}</div>
              <div className="font-urdu text-xs leading-loose text-indigo-200/60">{it.label}</div>
            </div>
          ))}
        </div>

        <h3 className="font-urdu mt-5 mb-2 text-sm leading-loose text-indigo-200/60">کوششوں کی تقسیم</h3>
        <div className="space-y-1.5">
          {stats.distribution.map((n, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-3 text-sm text-slate-400">{i + 1}</span>
              <div
                className="rounded-md bg-[#1f9d8a] px-2 py-0.5 text-left text-sm font-bold"
                style={{ width: `${Math.max(10, (n / max) * 100)}%`, opacity: n ? 1 : 0.35 }}
              >
                {n}
              </div>
            </div>
          ))}
        </div>

        {onShare && (
          <button
            onClick={onShare}
            className="font-urdu mt-6 w-full rounded-full bg-[#e9b44c] py-2 text-lg leading-loose text-[#1a1200] transition active:scale-95"
          >
            شیئر کریں
          </button>
        )}
      </div>
    </div>
  )
}