import { useCallback, useEffect, useState } from 'react'
import BootSequence from './BootSequence'
import Television from './Television'
import Terminal from './Terminal'
import { THEMES } from './data'
import { setSoundEnabled } from './typingSound'

const DUST = [
  { x: '12%', y: '68%', size: '2px', dur: '19s', delay: '-4s' },
  { x: '18%', y: '42%', size: '1px', dur: '24s', delay: '-11s' },
  { x: '24%', y: '78%', size: '2px', dur: '21s', delay: '-16s' },
  { x: '31%', y: '55%', size: '1px', dur: '27s', delay: '-2s' },
  { x: '38%', y: '88%', size: '3px', dur: '18s', delay: '-9s' },
  { x: '44%', y: '34%', size: '1px', dur: '23s', delay: '-14s' },
  { x: '51%', y: '72%', size: '2px', dur: '20s', delay: '-6s' },
  { x: '58%', y: '47%', size: '1px', dur: '26s', delay: '-19s' },
  { x: '64%', y: '82%', size: '2px', dur: '17s', delay: '-3s' },
  { x: '71%', y: '39%', size: '1px', dur: '25s', delay: '-13s' },
  { x: '77%', y: '64%', size: '2px', dur: '22s', delay: '-8s' },
  { x: '84%', y: '76%', size: '1px', dur: '28s', delay: '-17s' },
  { x: '89%', y: '49%', size: '2px', dur: '20s', delay: '-5s' },
  { x: '93%', y: '86%', size: '1px', dur: '24s', delay: '-12s' },
  { x: '9%', y: '58%', size: '1px', dur: '26s', delay: '-7s' },
  { x: '67%', y: '92%', size: '2px', dur: '19s', delay: '-15s' },
]

function initialTheme() {
  try {
    const saved = localStorage.getItem('rt-theme')
    if (saved && THEMES[saved]) return saved
  } catch {
    /* storage can be blocked */
  }
  return 'green'
}

export default function App() {
  const [powered, setPowered] = useState(false)
  const [booted, setBooted] = useState(false)
  const [theme, setTheme] = useState(initialTheme)
  const [soundOn, setSoundOn] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setPowered(true), 340)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const active = THEMES[theme] ?? THEMES.green
    const root = document.documentElement
    root.style.setProperty('--terminal-color', active.color)
    root.style.setProperty('--terminal-glow', active.glow)
    root.style.setProperty('--terminal-dim', active.dim)
    root.style.setProperty('--terminal-hot', active.color)
    root.style.setProperty('--readout-ink', active.color)
    root.style.setProperty('--link-underline', active.dim)
    root.style.setProperty('--selection-bg', active.color)
    root.style.setProperty('--focus', active.color)
    try {
      localStorage.setItem('rt-theme', theme)
    } catch {
      /* storage can be blocked */
    }
  }, [theme])

  useEffect(() => {
    setSoundEnabled(soundOn)
  }, [soundOn])

  const handleBootComplete = useCallback(() => setBooted(true), [])

  const togglePower = useCallback(() => setPowered((value) => !value), [])

  const cycleTheme = useCallback(() => {
    setTheme((current) => {
      const keys = Object.keys(THEMES)
      const next = (keys.indexOf(current) + 1) % keys.length
      return keys[next]
    })
  }, [])

  const toggleSound = useCallback(() => setSoundOn((value) => !value), [])

  return (
    <main className="scene">
      <h1 className="sr-only">Pratik Gupta, Junior DevOps and Cloud Engineer</h1>
      <div className="scene-noise" aria-hidden="true" />
      <div className="dust" aria-hidden="true">
        {DUST.map((particle, index) => (
          <i
            key={index}
            style={{
              '--x': particle.x,
              '--y': particle.y,
              '--size': particle.size,
              '--dur': particle.dur,
              '--delay': particle.delay,
            }}
          />
        ))}
      </div>

      <div className="scene-stage">
        <Television
          powered={powered}
          onTogglePower={togglePower}
          theme={theme}
          onCycleTheme={cycleTheme}
          soundOn={soundOn}
          onToggleSound={toggleSound}
        >
          {booted ? (
            <Terminal
              powered={powered}
              theme={theme}
              onThemeChange={setTheme}
              soundOn={soundOn}
              onSoundChange={setSoundOn}
            />
          ) : (
            <BootSequence onComplete={handleBootComplete} />
          )}
        </Television>
      </div>

      <p className="scene-status" role="status" aria-live="polite">
        <span>{powered ? 'System online' : 'System off'}</span>
      </p>
    </main>
  )
}
