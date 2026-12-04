// Port of `Ys` (texts/publicapp.txt 1725–1791)
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

const KEY = 'nexora_announcement_dismissed'
// The reference fetches /api/website-status and shows its `announcementText`, which on the live site is:
const LIVE_TEXT = 'Welcome to NEXORA — UI Reverse Engineering Challenge. Good luck!'
// (bundle default when the API is unreachable: "Free express delivery on orders above ₹5,000 — use NEXORA10 for 10% off your first order")

export default function AnnouncementBar() {
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) !== '1'
    } catch {
      return true
    }
  })
  const dismiss = () => {
    setOpen(false)
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* ignore */
    }
  }
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#0A0A0F] text-white relative overflow-hidden border-b border-white/[0.06]"
        >
          <div className="container mx-auto px-10 py-2.5 flex items-center justify-center gap-3">
            <span className="relative flex w-1.5 h-1.5 flex-shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#7557F6] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full w-1.5 h-1.5 bg-[#7557F6]" />
            </span>
            <span className="mono-label text-white/70 text-center normal-case tracking-[0.04em] text-[11.5px]">{LIVE_TEXT}</span>
          </div>
          <button onClick={dismiss} aria-label="Dismiss announcement" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/50 hover:text-white rounded-full transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
