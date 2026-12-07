import { useEffect, useRef } from 'react'

export default function MatrixRain({ active, onComplete, themeColor }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const startTime = useRef(null)

  useEffect(() => {
    if (!active) return undefined

    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return undefined

    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let columns = 0
    let drops = []
    let fontSize = 14

    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const width = Math.max(1, rect.width)
      const height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fontSize = Math.max(10, Math.min(16, Math.round(width / 64)))
      columns = Math.max(1, Math.floor(width / fontSize))
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize))
    }

    resize()
    startTime.current = Date.now()
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF'
    const fontFamily = getComputedStyle(canvas).fontFamily || 'monospace'

    const draw = () => {
      const rect = parent.getBoundingClientRect()
      const width = Math.max(1, rect.width)
      const height = Math.max(1, rect.height)

      ctx.fillStyle = 'rgba(3, 9, 5, 0.06)'
      ctx.fillRect(0, 0, width, height)

      ctx.fillStyle = themeColor || getComputedStyle(canvas).color
      ctx.font = `${fontSize}px ${fontFamily}`

      for (let i = 0; i < drops.length; i += 1) {
        const char = chars[Math.floor(Math.random() * chars.length)]
        ctx.fillText(char, i * fontSize, drops[i] * fontSize)

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i] += 1
      }

      const elapsed = Date.now() - startTime.current
      if (elapsed > 5000) {
        const fadeProgress = Math.min((elapsed - 5000) / 800, 1)
        ctx.fillStyle = `rgba(3, 9, 5, ${fadeProgress * 0.16})`
        ctx.fillRect(0, 0, width, height)

        if (fadeProgress >= 1) {
          cancelAnimationFrame(animRef.current)
          onComplete?.()
          return
        }
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)

    const observer = new ResizeObserver(resize)
    observer.observe(parent)

    return () => {
      cancelAnimationFrame(animRef.current)
      observer.disconnect()
    }
  }, [active, onComplete, themeColor])

  if (!active) return null

  return <canvas ref={canvasRef} className="matrix-canvas" aria-hidden="true" />
}
