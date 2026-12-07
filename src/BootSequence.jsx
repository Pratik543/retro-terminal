import { useEffect, useRef, useState } from 'react'
import { BOOT_SEQUENCE } from './data'

export default function BootSequence({ onComplete }) {
  const [lines, setLines] = useState([])
  const containerRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    let timer
    let index = 0

    const step = () => {
      if (cancelled) return

      if (index >= BOOT_SEQUENCE.length) {
        timer = window.setTimeout(() => {
          if (!cancelled) onComplete()
        }, 760)
        return
      }

      const item = BOOT_SEQUENCE[index]
      index += 1

      timer = window.setTimeout(() => {
        if (cancelled) return
        setLines((previous) => [...previous, item])
        step()
      }, item.delay)
    }

    timer = window.setTimeout(step, 640)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [onComplete])

  useEffect(() => {
    const node = containerRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [lines])

  return (
    <div className="boot" ref={containerRef} aria-label="System boot sequence">
      {lines.map((line, index) => (
        <p
          key={`${index}-${line.text}`}
          className={`boot-line${line.kind ? ` boot-line--${line.kind}` : ''}`}
        >
          {line.text}
        </p>
      ))}
      {lines.length < BOOT_SEQUENCE.length && (
        <span className="cursor-block boot-cursor" aria-hidden="true" />
      )}
    </div>
  )
}
