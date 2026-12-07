const BAR_WIDTH = 16

export default function SkillBar({ name, level, index, themeColor }) {
  const filled = Math.round((level / 100) * BAR_WIDTH)
  const empty = BAR_WIDTH - filled

  return (
    <div
      className="terminal-line terminal-output skill-line"
      style={{ '--skill-delay': `${index * 60}ms` }}
    >
      {'  '}{name.padEnd(23)} [
      <span style={{ color: themeColor }}>{'█'.repeat(filled)}</span>
      <span style={{ opacity: 0.3 }}>{'░'.repeat(empty)}</span>
      ] {level}%
    </div>
  )
}
