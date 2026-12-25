import React, { useEffect, useState } from 'react'

const DEFAULT_ENDINGS = [
  "What's Next.",
  'AI Systems.',
  'Scalable Software.',
]

/**
 * Keeps the opening headline static and smoothly types/erases only the ending phrase
 * every 3 seconds with a blinking caret. Zero layout shift, respects reduced motion.
 */
export function TypewriterHeadline({
  topLine = 'Engineering Intelligence.',
  prefix = 'Building ',
  endings = DEFAULT_ENDINGS,
  pauseMs = 3000,
}) {
  const [index, setIndex] = useState(0)
  const [chars, setChars] = useState(endings[0].length)
  const [deleting, setDeleting] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq?.matches) setReduced(true)
  }, [])

  const current = endings[index % endings.length]

  useEffect(() => {
    if (reduced) return

    let timer
    if (!deleting && chars < current.length) {
      timer = setTimeout(() => setChars((c) => c + 1), 55)
    } else if (!deleting && chars >= current.length) {
      timer = setTimeout(() => setDeleting(true), pauseMs)
    } else if (deleting && chars > 0) {
      timer = setTimeout(() => setChars((c) => c - 1), 30)
    } else {
      setDeleting(false)
      setIndex((prev) => (prev + 1) % endings.length)
    }

    return () => clearTimeout(timer)
  }, [chars, deleting, current.length, endings.length, pauseMs, reduced])

  const shown = reduced ? endings[0] : current.slice(0, chars)

  return (
    <h1
      className="font-display text-4xl sm:text-6xl xl:text-[4.4rem] font-semibold leading-[1.06] tracking-[-0.036em] text-[var(--text)]"
      aria-label={`${topLine} ${prefix}${current}`}
    >
      <span className="block">{topLine}</span>
      <span className="block min-h-[1.08em]">
        {prefix}
        <span className="gradient-text">{shown}</span>
        {!reduced && (
          <span
            aria-hidden="true"
            className="inline-block w-[3px] sm:w-[4px] h-[0.8em] bg-[var(--accent)] ml-1 align-[-0.06em] rounded-full animate-pulse"
          />
        )}
      </span>
    </h1>
  )
}
