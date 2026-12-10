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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="animate-rise w-full max-w-sm rounded-2xl border-2 border-[#b58a42] bg-[linear-gradient(145deg,#5b3a22,#3b2617_55%,#2d1d12)] p-5 text-[#f3e6cf] shadow-[inset_0_2px_6px_#9a7040,inset_0_-5px_9px_#211309,0_12px_28px_rgba(0,0,0,.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-urdu text-2xl leading-loose text-[#f0d58c]">اعداد و شمار</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl text-[#f0d58c] hover:text-white">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          {items.map((it) => (
            <div key={it.label}>
              <div className="text-3xl font-bold">{it.value}</div>
              <div className="font-urdu text-xs leading-loose text-[#f3e6cf]">{it.label}</div>
            </div>
          ))}
        </div>

        <h3 className="font-urdu mt-5 mb-2 text-sm leading-loose text-[#f3e6cf]">کوششوں کی تقسیم</h3>
        <div className="space-y-1.5">
          {stats.distribution.map((n, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-3 text-sm text-[#f3e6cf]">{i + 1}</span>
              <div
                className="rounded-md bg-[#2b8259] px-2 py-0.5 text-left text-sm font-bold"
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
            className="font-urdu mt-6 w-full rounded-full bg-gradient-to-b from-[#d7ad5a] to-[#8c6420] py-2 text-lg leading-loose text-[#24170b] shadow-[inset_0_1px_1px_#fff5c8,0_3px_6px_#170d06] transition active:scale-95"
          >
            شیئر کریں
          </button>
        )}
      </div>
    </div>
  )
}