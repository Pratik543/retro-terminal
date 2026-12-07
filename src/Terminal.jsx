import { useState, useRef, useEffect, useCallback } from 'react'
import OutputBlock from './OutputBlock'
import MatrixRain from './MatrixRain'
import {
  THEMES, COMMANDS, HELP_TEXT, WHOAMI_TEXT, ABOUT_TEXT, PROJECTS_TEXT,
  CONTACT_TEXT, EDUCATION_TEXT, EXPERIENCE_TEXT, CERTIFICATIONS_TEXT,
  GITHUB_TEXT, RESUME_TEXT, NEOFETCH_TEXT, SUDO_TEXT, WEATHER_DATA,
  ASCII_ART_COLLECTION, FORTUNE_QUOTES,
} from './data'

// Minimal 5x5 block font for `banner`
const BANNER_FONT = {
  A: ['#####','#   #','#####','#   #','#   #'],
  B: ['#### ','#   #','#### ','#   #','#### '],
  C: [' ####','#    ','#    ','#    ',' ####'],
  D: ['#### ','#   #','#   #','#   #','#### '],
  E: ['#####','#    ','#### ','#    ','#####'],
  F: ['#####','#    ','#### ','#    ','#    '],
  G: [' ####','#    ','# ###','#   #',' ####'],
  H: ['#   #','#   #','#####','#   #','#   #'],
  I: ['#####','  #  ','  #  ','  #  ','#####'],
  J: ['#####','   # ','   # ','#  # ',' ##  '],
  K: ['#   #','#  # ','###  ','#  # ','#   #'],
  L: ['#    ','#    ','#    ','#    ','#####'],
  M: ['#   #','## ##','# # #','#   #','#   #'],
  N: ['#   #','##  #','# # #','#  ##','#   #'],
  O: [' ### ','#   #','#   #','#   #',' ### '],
  P: ['#### ','#   #','#### ','#    ','#    '],
  Q: [' ### ','#   #','# # #','#  ##',' ## #'],
  R: ['#### ','#   #','#### ','#  # ','#   #'],
  S: [' ####','#    ',' ### ','    #','#### '],
  T: ['#####','  #  ','  #  ','  #  ','  #  '],
  U: ['#   #','#   #','#   #','#   #',' ### '],
  V: ['#   #','#   #','#   #',' # # ','  #  '],
  W: ['#   #','#   #','# # #','## ##','#   #'],
  X: ['#   #',' # # ','  #  ',' # # ','#   #'],
  Y: ['#   #',' # # ','  #  ','  #  ','  #  '],
  Z: ['#####','   # ','  #  ',' #   ','#####'],
  ' ': ['     ','     ','     ','     ','     '],
  '!': ['  #  ','  #  ','  #  ','     ','  #  '],
  '?': ['#### ','    #','  ## ','     ','  #  '],
}

function bannerText(text) {
  const lines = ['', '', '', '', '']
  for (const character of text) {
    const glyph = BANNER_FONT[character] || BANNER_FONT[' ']
    for (let i = 0; i < 5; i += 1) lines[i] += glyph[i] + ' '
  }
  return lines
}

export default function Terminal({
  powered,
  theme,
  onThemeChange,
  soundOn,
  onSoundChange,
}) {
  const [history, setHistory] = useState(() => [
    {
      id: -1,
      type: 'output',
      lines: [
        '',
        '  [1986 RETRO COMPUTING SYSTEM]',
        '  BIOS VERSION 1.04',
        '',
        '  MEMORY CHECK ........... OK',
        '  SYSTEM READY.',
        '',
        '  Welcome to DEVOPS CHAMP.',
        '',
        '  Type "help" to explore the system.',
        '',
      ],
    },
  ])
  const [input, setInput] = useState('')
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [matrixActive, setMatrixActive] = useState(false)
  const [suggestion, setSuggestion] = useState('')
  const [gameActive, setGameActive] = useState(false)
  const [gameTarget, setGameTarget] = useState(null)
  const [gameAttempts, setGameAttempts] = useState(0)

  const inputRef = useRef(null)
  const scrollRef = useRef(null)
  const idCounter = useRef(0)
  const sessionBootTime = useRef(null)

  const themeColor = (THEMES[theme] ?? THEMES.green).color

  useEffect(() => {
    sessionBootTime.current = Date.now()
  }, [])

  // Ctrl+L clears, as in a shell
  useEffect(() => {
    if (!powered) return undefined

    const onKey = (event) => {
      if (event.ctrlKey && event.key.toLowerCase() === 'l') {
        event.preventDefault()
        setHistory([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [powered])

  // Follow the newest output, but leave the view alone once the visitor has
  // scrolled up to read something.
  const scrollToBottom = useCallback((force = false) => {
    const node = scrollRef.current
    if (!node) return
    const distance = node.scrollHeight - node.scrollTop - node.clientHeight
    if (force || distance < 160) node.scrollTop = node.scrollHeight
  }, [])

  useEffect(() => {
    requestAnimationFrame(() => scrollToBottom(true))
  }, [history, scrollToBottom])

  // Typed output keeps growing after the entry lands, so the scroll has to
  // follow each new line rather than only the moment the entry appears.
  const handleOutputGrow = useCallback(() => {
    requestAnimationFrame(() => scrollToBottom(false))
  }, [scrollToBottom])

  const focusInput = useCallback(() => {
    if (!powered) return
    inputRef.current?.focus({ preventScroll: true })
  }, [powered])

  // Desktop gets the caret on click; touch devices tap the input directly.
  // No autofocus: the page opens on the set, not on a form field. Typing
  // anywhere reclaims the caret, so the knobs never leave the terminal deaf.
  useEffect(() => {
    if (!powered) return undefined

    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const active = document.activeElement
      const tag = active?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) return
      if (tag === 'BUTTON' && (event.key === ' ' || event.key === 'Enter')) return
      if (event.key.length !== 1) return
      if (matrixActive) setMatrixActive(false)
      focusInput()
    }

    const onPointerDown = (event) => {
      if (event.button !== 0) return
      if (event.target.closest('a, button, input, select, textarea')) return
      focusInput()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [powered, focusInput, matrixActive])

  const addEntry = (type, data) => {
    const id = idCounter.current
    idCounter.current += 1
    setHistory((previous) => [...previous, { id, type, ...data }])
  }

  const processGameInput = (command) => {
    const trimmed = command.trim().toLowerCase()
    addEntry('command', { text: command.trim() })

    if (trimmed === 'quit' || trimmed === 'exit') {
      setGameActive(false)
      setGameTarget(null)
      setGameAttempts(0)
      addEntry('output', { lines: ['', '  Game exited. Back to the terminal.', ''] })
      return
    }

    const guess = parseInt(trimmed, 10)
    if (Number.isNaN(guess)) {
      addEntry('output', { lines: ['', '  Enter a number between 1 and 100, or "quit" to exit.', ''] })
      return
    }

    const attempts = gameAttempts + 1
    setGameAttempts(attempts)

    if (guess === gameTarget) {
      setGameActive(false)
      setGameTarget(null)
      setGameAttempts(0)
      const rating = attempts <= 3
        ? '*** excellent'
        : attempts <= 5
          ? '**  nice work'
          : attempts <= 7
            ? '*   not bad'
            : '    you got there'
      addEntry('output', {
        lines: [
          '',
          `  Correct. The number was ${gameTarget}.`,
          `  You got it in ${attempts} attempt${attempts === 1 ? '' : 's'}.`,
          '',
          `  Rating: ${rating}`,
          '',
        ],
      })
    } else if (guess < gameTarget) {
      addEntry('output', { lines: ['', `  Too low. Try higher. (attempt ${attempts})`, ''] })
    } else {
      addEntry('output', { lines: ['', `  Too high. Try lower. (attempt ${attempts})`, ''] })
    }
  }

  const processCommand = (command) => {
    if (gameActive) {
      processGameInput(command)
      return
    }

    const trimmed = command.trim().toLowerCase()
    const parts = trimmed.split(/\s+/)
    const base = parts[0]

    addEntry('command', { text: command.trim() })

    if (command.trim()) {
      setCommandHistory((previous) => [...previous, command.trim()])
    }
    setHistoryIndex(-1)

    switch (base) {
      case 'help':
        addEntry('output', { lines: HELP_TEXT })
        break

      case 'whoami':
        addEntry('output', { lines: WHOAMI_TEXT })
        break

      case 'about':
        addEntry('output', { lines: ABOUT_TEXT })
        break

      case 'skills':
        addEntry('skills', {})
        break

      case 'projects':
        addEntry('output', { lines: PROJECTS_TEXT })
        break

      case 'contact':
        addEntry('output', { lines: CONTACT_TEXT })
        break

      case 'education':
        addEntry('output', { lines: EDUCATION_TEXT })
        break

      case 'experience':
        addEntry('output', { lines: EXPERIENCE_TEXT })
        break

      case 'certifications':
      case 'certs':
        addEntry('output', { lines: CERTIFICATIONS_TEXT })
        break

      case 'github':
      case 'gh':
        addEntry('output', { lines: GITHUB_TEXT })
        break

      case 'resume':
      case 'cv':
        addEntry('output', { lines: RESUME_TEXT })
        break

      case 'neofetch':
        addEntry('output', {
          lines: NEOFETCH_TEXT.map((line) => (
            line.includes('Theme:')
              ? line.replace(/Theme:.*$/, `Theme: ${(THEMES[theme] ?? THEMES.green).name}`)
              : line
          )),
        })
        break

      case 'clear':
        setHistory([])
        return

      case 'theme': {
        const nextTheme = parts[1]
        if (nextTheme && THEMES[nextTheme]) {
          onThemeChange(nextTheme)
          addEntry('output', { lines: ['', `  Theme changed to ${THEMES[nextTheme].name}.`, ''] })
        } else {
          addEntry('output', {
            lines: [
              '',
              '  Usage: theme <colour>',
              `  Available: ${Object.keys(THEMES).join(', ')}`,
              '',
            ],
          })
        }
        break
      }

      case 'matrix':
        addEntry('output', { lines: ['', '  Entering the matrix...', '  Press any key to exit.', ''] })
        window.setTimeout(() => setMatrixActive(true), 500)
        break

      case 'weather': {
        const requested = parts[1]?.replace(/[<>]/g, '')
        const city = !requested || requested === 'city' ? 'mumbai' : requested
        if (WEATHER_DATA[city]) {
          const weather = WEATHER_DATA[city]
          addEntry('output', {
            lines: [
              '',
              boxTop(),
              rowLine(`  WEATHER — ${weather.city}`),
              boxBottom(),
              '',
              ...weather.art.map((line) => '    ' + line),
              '',
              `    condition : ${weather.condition}`,
              `    temp      : ${weather.temp}`,
              `    wind      : ${weather.wind}`,
              `    humidity  : ${weather.humidity}`,
              '',
            ],
          })
        } else {
          addEntry('output', {
            lines: [
              '',
              '  Usage: weather <city>',
              `  Available: ${Object.keys(WEATHER_DATA).join(', ')}`,
              '',
            ],
          })
        }
        break
      }

      case 'games': {
        const target = Math.floor(Math.random() * 100) + 1
        setGameActive(true)
        setGameTarget(target)
        setGameAttempts(0)
        addEntry('output', {
          lines: [
            '',
            '  NUMBER GUESSING GAME',
            '  --------------------',
            '',
            '  I am thinking of a number between 1 and 100.',
            '  Type your guess and press Enter.',
            '  Type "quit" to exit the game.',
            '',
            '  Good luck.',
            '',
          ],
        })
        break
      }

      case 'ascii-art': {
        const chosen = ASCII_ART_COLLECTION[Math.floor(Math.random() * ASCII_ART_COLLECTION.length)]
        addEntry('output', {
          lines: [
            '',
            `  -- ${chosen.name} --`,
            '',
            ...chosen.art.map((line) => '    ' + line),
          ],
        })
        break
      }

      case 'fortune': {
        const quote = FORTUNE_QUOTES[Math.floor(Math.random() * FORTUNE_QUOTES.length)]
        addEntry('output', {
          lines: [
            '',
            '  FORTUNE',
            '  -------',
            '',
            ...wrapText(quote, 42).map((line) => `  ${line}`),
            '',
          ],
        })
        break
      }

      case 'history': {
        const recent = commandHistory.slice(-20)
        if (recent.length === 0) {
          addEntry('output', { lines: ['', '  No command history yet.', ''] })
        } else {
          addEntry('output', {
            lines: [
              '',
              '  COMMAND HISTORY',
              '  ---------------',
              '',
              ...recent.map((item, index) => `  ${String(index + 1).padStart(4)}  ${item}`),
              '',
            ],
          })
        }
        break
      }

      case 'sound': {
        const mode = parts[1]
        if (mode === 'on') {
          onSoundChange(true)
          addEntry('output', { lines: ['', '  Typing sounds enabled.', ''] })
        } else if (mode === 'off') {
          onSoundChange(false)
          addEntry('output', { lines: ['', '  Typing sounds disabled.', ''] })
        } else {
          addEntry('output', {
            lines: [
              '',
              `  Sound is currently: ${soundOn ? 'on' : 'off'}`,
              '  Usage: sound on | sound off',
              '',
            ],
          })
        }
        break
      }

      case 'date': {
        addEntry('output', { lines: ['', `  ${new Date().toDateString()}`, ''] })
        break
      }

      case 'time': {
        addEntry('output', { lines: ['', `  ${new Date().toLocaleTimeString()}`, ''] })
        break
      }

      case 'echo': {
        const rest = command.trim().slice(4).trim()
        addEntry('output', { lines: ['', `  ${rest || ''}`, ''] })
        break
      }

      case 'uname':
        addEntry('output', { lines: ['', '  RetroOS 1.04 x86_64 (Meridian Model 14)', ''] })
        break

      case 'uptime': {
        const bootTime = sessionBootTime.current || Date.now()
        const seconds = Math.floor((Date.now() - bootTime) / 1000)
        const minutes = Math.floor(seconds / 60)
        const remainder = seconds % 60
        addEntry('output', {
          lines: ['', `  up ${minutes}m ${remainder}s  — ${commandHistory.length} commands issued`, ''],
        })
        break
      }

      case 'coffee':
        addEntry('output', {
          lines: [
            '',
            '         (  )   (   )  )',
            '          ) (   )  (  (',
            '          ( )  (    ) )',
            '          _____________',
            '         <_____________> ___',
            '         |             |/ _ \\',
            '         |               | | |',
            '         |               |_| |',
            '      ___|             |\\___/',
            '     /    \\___________/    \\',
            '     \\_____________________/',
            '',
            '  Coffee served. Have a productive session.',
            '',
          ],
        })
        break

      case 'cowsay': {
        const say = command.trim().slice(6).trim() || 'Moo!'
        const bar = '-'.repeat(say.length + 2)
        addEntry('output', {
          lines: [
            '',
            `   +${bar}+`,
            `   | ${say} |`,
            `   +${bar}+`,
            '          \\   ^__^',
            '           \\  (oo)\\_______',
            '              (__)\\       )\\/\\',
            '                  ||----w |',
            '                  ||     ||',
            '',
          ],
        })
        break
      }

      case 'stats': {
        const uniqueCommands = new Set(commandHistory.map((item) => item.split(' ')[0])).size
        addEntry('output', {
          lines: [
            '',
            '  SESSION STATS',
            '  -------------',
            '',
            `    commands issued : ${commandHistory.length}`,
            `    unique commands : ${uniqueCommands}`,
            `    current theme   : ${(THEMES[theme] ?? THEMES.green).name}`,
            `    history entries : ${history.length}`,
            '',
          ],
        })
        break
      }

      case 'banner': {
        const word = (command.trim().slice(6).trim() || 'HELLO').toUpperCase().slice(0, 10)
        addEntry('output', { lines: ['', ...bannerText(word).map((line) => '  ' + line), ''] })
        break
      }

      case 'cal': {
        const now = new Date()
        const month = now.getMonth()
        const year = now.getFullYear()
        const firstDay = new Date(year, month, 1).getDay()
        const days = new Date(year, month + 1, 0).getDate()
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
        const lines = ['', `     ${monthNames[month]} ${year}`, '  Su Mo Tu We Th Fr Sa']
        const cells = Array.from({ length: firstDay }, () => '  ')
        for (let day = 1; day <= days; day += 1) {
          cells.push(String(day).padStart(2))
        }
        while (cells.length % 7 !== 0) cells.push('  ')
        for (let index = 0; index < cells.length; index += 7) {
          lines.push('  ' + cells.slice(index, index + 7).join(' '))
        }
        lines.push('', `  today is ${now.getDate()}`, '')
        addEntry('output', { lines })
        break
      }

      case 'rickroll':
        addEntry('output', {
          lines: ['', '  Never gonna give you up...', '  Opening YouTube (j/k, just a message)', '  Never gonna let you down...', ''],
        })
        break

      case 'share': {
        const url = window.location.origin + window.location.pathname
        try {
          navigator.clipboard.writeText(url)
          addEntry('output', { lines: ['', '  URL copied to clipboard:', `    ${url}`, ''] })
        } catch {
          addEntry('output', { lines: ['', '  Share URL:', `    ${url}`, ''] })
        }
        break
      }

      case 'sudo':
        if (trimmed.includes('rm -rf')) {
          addEntry('output', { lines: SUDO_TEXT })
        } else {
          addEntry('output', {
            lines: ['', `  command not found: ${command.trim()}`, '  Type "help" for available commands.', ''],
          })
        }
        break

      default:
        if (trimmed === '') break
        addEntry('output', {
          lines: ['', `  command not found: ${command.trim()}`, '  Type "help" for available commands.', ''],
        })
    }
  }

  const handleTab = (event) => {
    event.preventDefault()
    const partial = input.toLowerCase()
    if (!partial) return

    const matches = COMMANDS.filter((command) => command.startsWith(partial))
    if (matches.length === 1) {
      const command = matches[0]
      const needsArgument = ['theme', 'weather', 'sound', 'banner', 'cowsay', 'echo'].includes(command)
      setInput(needsArgument ? command + ' ' : command)
      setSuggestion('')
    } else if (matches.length > 1) {
      addEntry('command', { text: input })
      addEntry('output', { lines: ['', '  ' + matches.join('  '), ''] })
    }
  }

  const handleInputChange = (event) => {
    const value = event.target.value
    setInput(value)
    setHistoryIndex(-1)

    if (value) {
      const match = COMMANDS.find(
        (command) => command.startsWith(value.toLowerCase()) && command !== value.toLowerCase()
      )
      setSuggestion(match ? match.slice(value.length) : '')
    } else {
      setSuggestion('')
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') {
      handleTab(event)
      return
    }

    if (event.key === 'Enter') {
      // Clear the prompt first so a command that throws can never leave the
      // buffer behind and concatenate onto the next thing the visitor types.
      const submitted = input
      setInput('')
      setSuggestion('')
      try {
        processCommand(submitted)
      } catch (error) {
        addEntry('output', {
          lines: ['', `  command failed: ${error.message}`, '  the shell recovered, try again.', ''],
        })
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (commandHistory.length === 0) return
      const nextIndex = historyIndex === -1
        ? commandHistory.length - 1
        : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(commandHistory[nextIndex])
      setSuggestion('')
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (historyIndex === -1) return
      if (historyIndex >= commandHistory.length - 1) {
        setHistoryIndex(-1)
        setInput('')
        setSuggestion('')
      } else {
        const nextIndex = historyIndex + 1
        setHistoryIndex(nextIndex)
        setInput(commandHistory[nextIndex])
        setSuggestion('')
      }
      return
    }

    if (matrixActive) {
      setMatrixActive(false)
    }
  }

  const promptPrefix = gameActive ? 'guess> ' : 'visitor@meridian:~$ '

  return (
    <>
      <MatrixRain
        active={matrixActive}
        onComplete={() => setMatrixActive(false)}
        themeColor={themeColor}
      />

      <div className="terminal">
        <div
          className="terminal-scroll"
          ref={scrollRef}
          onClick={(event) => {
            if (event.target.closest('a')) return
            focusInput()
          }}
        >
          <div className="terminal-inner">
            {history.map((entry, index) => (
              <div key={entry.id} className="terminal-entry">
                <OutputBlock
                  entry={entry}
                  themeColor={themeColor}
                  isLatest={index === history.length - 1}
                  onGrow={handleOutputGrow}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="terminal-input-line">
          <span className="terminal-input-prompt">{promptPrefix}</span>
          <div className="terminal-input-wrap">
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={!powered}
              tabIndex={powered ? 0 : -1}
              aria-label="Terminal command input"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
            />
            <div className="terminal-caret-layer" aria-hidden="true">
              <span className="terminal-ghost">{input}</span>
              <span className="terminal-suggestion">{suggestion}</span>
              <span className="cursor-block" />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// Small local helpers so weather output keeps the same box width as the rest.
function boxTop() {
  return '  +' + '-'.repeat(44) + '+'
}

function boxBottom() {
  return '  +' + '-'.repeat(44) + '+'
}

function rowLine(text) {
  return '  | ' + text.padEnd(42).slice(0, 42) + ' |'
}

function wrapText(text, width) {
  const words = text.split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    if (!line) {
      line = word
    } else if ((line + ' ' + word).length <= width) {
      line += ' ' + word
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}
