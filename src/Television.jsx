import { THEMES } from './data'

const THEME_KEYS = Object.keys(THEMES)

export default function Television({
  powered,
  onTogglePower,
  theme,
  onCycleTheme,
  soundOn,
  onToggleSound,
  children,
}) {
  const themeIndex = Math.max(0, THEME_KEYS.indexOf(theme))
  const channel = String(themeIndex + 1).padStart(2, '0')
  const knobAngle = `${-140 + themeIndex * 40}deg`
  const volumeAngle = soundOn ? '54deg' : '-38deg'

  return (
    <div className="tv" data-power={powered ? 'on' : 'off'}>
      <div className="tv-body">
        <div className="screen-frame">
          <div className="crt" role="group" aria-label="CRT television screen">
            <div className="crt-surface">
              <div className="crt-content">{children}</div>
            </div>
            <div className="crt-flicker" aria-hidden="true" />
            <div className="crt-scanlines" aria-hidden="true" />
            <div className="crt-roll" aria-hidden="true" />
            <div className="crt-glass" aria-hidden="true" />
            <div className="crt-curve" aria-hidden="true" />
            <div className="crt-chroma" aria-hidden="true" />
            <div className="crt-noise" aria-hidden="true" />
            <div className="crt-flash" aria-hidden="true" />
          </div>
        </div>

        <div className="control-panel">
          <div className="speaker" aria-hidden="true" />

          <div className="knobs">
            <div className="control">
              <span className="readout" aria-hidden="true">
                {channel}
              </span>
              <button
                type="button"
                className="knob"
                onClick={onCycleTheme}
                style={{ '--knob-angle': knobAngle }}
                aria-label={`Channel knob, phosphor ${THEMES[theme].name}. Change colour.`}
              >
                <span className="knob-face" aria-hidden="true">
                  <span className="knob-mark" />
                </span>
              </button>
              <span className="control-label">channel</span>
            </div>

            <div className="control">
              <button
                type="button"
                className="knob"
                onClick={onToggleSound}
                aria-pressed={soundOn}
                aria-label={`Volume knob, typing sound ${soundOn ? 'on' : 'off'}`}
                style={{ '--knob-angle': volumeAngle }}
              >
                <span className="knob-face" aria-hidden="true">
                  <span className="knob-mark" />
                </span>
              </button>
              <span className="control-label">volume</span>
            </div>
          </div>

          <div className="vents" aria-hidden="true" />

          <div className="power-cluster">
            <span className={`led${powered ? ' is-on' : ''}`} aria-hidden="true" />
            <button
              type="button"
              className="power-button"
              onClick={onTogglePower}
              aria-pressed={powered}
              aria-label={powered ? 'Switch television off' : 'Switch television on'}
            >
              <span className="power-groove" aria-hidden="true" />
            </button>
            <span className="control-label">power</span>
          </div>
        </div>
      </div>

      <div className="brandplate">
        <span className="brand">Meridian</span>
        <span className="model">Model 14</span>
        <span className="model">1986</span>
      </div>

      <div className="tv-feet" aria-hidden="true">
        <span />
        <span />
      </div>
    </div>
  )
}
