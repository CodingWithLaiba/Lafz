import type { TileState } from '../utils/evaluateGuess'
import Tile from './Tile'

interface Example {
  letters: string[]
  index: number
  state: TileState
  text: string
}

const EXAMPLES: Example[] = [
  { letters: ['پ', 'ا', 'ن', 'ی'], index: 0, state: 'correct', text: 'حرف «پ» لفظ میں ہے اور صحیح جگہ پر ہے۔' },
  { letters: ['د', 'و', 'س', 'ت'], index: 1, state: 'present', text: 'حرف «و» لفظ میں ہے مگر غلط جگہ پر ہے۔' },
  { letters: ['چ', 'ا', 'ن', 'د'], index: 2, state: 'absent', text: 'حرف «ن» لفظ میں نہیں ہے۔' },
]

export default function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="animate-rise max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl border border-white/10 bg-[#14172b] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-urdu text-2xl leading-loose text-[#e9b44c]">کھیلنے کا طریقہ</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        <ul className="font-urdu space-y-1 text-base leading-loose text-indigo-100/90">
          <li>6 کوششوں میں چار حرفی لفظ بوجھیں۔</li>
          <li>ہر کوشش کے بعد حروف کا رنگ بتاتا ہے کہ آپ کتنے قریب ہیں۔</li>
          <li>ہر روز ایک نیا لفظ آتا ہے۔</li>
        </ul>

        <div className="mt-4 space-y-4">
          {EXAMPLES.map((ex) => (
            <div key={ex.text}>
              <div className="flex gap-2 [&>div]:h-14 [&>div]:w-14 [&>div]:text-3xl">
                {ex.letters.map((l, i) => (
                  <Tile key={i} letter={l} state={i === ex.index ? ex.state : undefined} />
                ))}
              </div>
              <p className="font-urdu mt-1 text-sm leading-loose text-indigo-200/80">{ex.text}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="font-urdu mt-6 w-full rounded-full bg-[#e9b44c] py-2 text-lg leading-loose text-[#1a1200] transition active:scale-95"
        >
          کھیلیں
        </button>
      </div>
    </div>
  )
}