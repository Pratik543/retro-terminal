import { useEffect, useRef } from 'react'
import { useTypingEffect } from './useTypingEffect'
import SkillBar from './SkillBar'
import { SKILLS_DATA, SKILLS_STACK } from './data'

const LINK_PATTERN = /(https?:\/\/[^\s]+|(?:www\.)?(?:github|linkedin)\.com\/[^\s]+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\/[\w./-]+\.(?:txt|pdf|html?))/gi

function renderLine(line) {
  if (!line) return line

  const parts = []
  let lastIndex = 0

  for (const match of line.matchAll(LINK_PATTERN)) {
    let raw = match[0]
    let trailing = ''

    while (/[),.;:!?]$/.test(raw)) {
      trailing = raw.slice(-1) + trailing
      raw = raw.slice(0, -1)
    }
    if (!raw) continue

    const start = match.index ?? 0
    if (start > lastIndex) parts.push(line.slice(lastIndex, start))

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)
    const href = isEmail
      ? `mailto:${raw}`
      : raw.startsWith('/')
        ? raw
        : /^https?:\/\//i.test(raw)
          ? raw
          : `https://${raw}`

    parts.push(
      <a
        key={`${start}-${raw}`}
        href={href}
        target={isEmail ? undefined : '_blank'}
        rel={isEmail ? undefined : 'noopener noreferrer'}
      >
        {raw}
      </a>
    )

    if (trailing) parts.push(trailing)
    lastIndex = start + match[0].length
  }

  if (lastIndex === 0) return line
  if (lastIndex < line.length) parts.push(line.slice(lastIndex))
  return parts
}

export default function OutputBlock({ entry, themeColor, isLatest, onGrow }) {
  const shouldType = isLatest && entry.type === 'output'
  const { displayedLines, isTyping } = useTypingEffect(
    entry.type === 'output' ? entry.lines : null,
    10,
    shouldType
  )

  const lineCount = (shouldType ? displayedLines : entry.lines)?.length ?? 0
  const growRef = useRef(onGrow)

  useEffect(() => {
    growRef.current = onGrow
  }, [onGrow])

  useEffect(() => {
    growRef.current?.()
  }, [lineCount])

  if (entry.type === 'command') {
    return (
      <div className="terminal-line terminal-command">
        <span className="terminal-prompt">visitor@meridian:~$ </span>
        {entry.text}
      </div>
    )
  }

  if (entry.type === 'skills') {
    return (
      <div>
        <div className="terminal-line terminal-output"> </div>
        <div className="terminal-line terminal-output">  +--------------------------------------------+</div>
        <div className="terminal-line terminal-output">  |              TECHNICAL SKILLS              |</div>
        <div className="terminal-line terminal-output">  +--------------------------------------------+</div>
        <div className="terminal-line terminal-output"> </div>
        {SKILLS_DATA.map((skill, index) => (
          <SkillBar
            key={skill.name}
            name={skill.name}
            level={skill.level}
            index={index}
            themeColor={themeColor}
          />
        ))}
        <div className="terminal-line terminal-output"> </div>
        {SKILLS_STACK.map((line) => (
          <div key={line} className="terminal-line terminal-output">{line}</div>
        ))}
        <div className="terminal-line terminal-output"> </div>
      </div>
    )
  }

  const lines = shouldType ? displayedLines : (entry.lines || [])

  return (
    <div>
      {lines.map((line, index) => (
        <div key={index} className="terminal-line terminal-output">
          {renderLine(line)}
        </div>
      ))}
      {isTyping && <span className="cursor-block" aria-hidden="true" />}
    </div>
  )
}
