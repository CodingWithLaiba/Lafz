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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="animate-rise max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-hidden rounded-2xl border-2 border-[#b58a42] bg-[linear-gradient(145deg,#5b3a22,#3b2617_55%,#2d1d12)] p-4 text-[#f3e6cf] shadow-[inset_0_2px_6px_#9a7040,inset_0_-5px_9px_#211309,0_12px_28px_rgba(0,0,0,.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-urdu text-xl leading-relaxed text-[#f0d58c]">کھیلنے کا طریقہ</h2>
          <button onClick={onClose} aria-label="Close" className="text-xl text-[#f0d58c] hover:text-white">
            ✕
          </button>
        </div>

        <ul className="font-urdu space-y-0.5 text-sm leading-relaxed text-[#f3e6cf]">
          <li>6 کوششوں میں چار حرفی لفظ بوجھیں۔</li>
          <li>ہر کوشش کے بعد حروف کا رنگ بتاتا ہے کہ آپ کتنے قریب ہیں۔</li>
          <li>ہر روز ایک نیا لفظ آتا ہے۔</li>
        </ul>

        <div className="mt-2 space-y-2">
          {EXAMPLES.map((ex) => (
            <div key={ex.text}>
              <div className="flex gap-1 [&>div]:h-11 [&>div]:w-11 [&>div]:text-2xl">
                {ex.letters.map((l, i) => (
                  <Tile key={i} letter={l} state={i === ex.index ? ex.state : undefined} />
                ))}
              </div>
              <p className="font-urdu mt-0 text-xs leading-relaxed text-[#f3e6cf]">{ex.text}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="font-urdu mt-3 w-full rounded-full bg-gradient-to-b from-[#d7ad5a] to-[#8c6420] py-1 text-base leading-relaxed text-[#24170b] shadow-[inset_0_1px_1px_#fff5c8,0_3px_6px_#170d06] transition active:scale-95"
        >
          کھیلیں
        </button>
      </div>
    </div>
  )
}