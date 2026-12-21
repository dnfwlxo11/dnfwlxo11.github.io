import { createContext, KeyboardEvent, useContext, useId, useState } from "react"
import projects, { type Project } from "@/data/projects"

export type SectionId = 'home' | 'skill' | 'project'
export type Target = { section: SectionId, project?: Project }

export const NavigateContext = createContext<(target: Target) => void>(() => {})

type Entry = { path: string, label: string, target: Target }
type Suggestion = { text: string, label: string, hint?: string, run: boolean }

const COMMANDS = [
  { name: 'cat', hint: '파일 열기' },
  { name: 'cd', hint: '이동' },
  { name: 'pwd', hint: '현재 경로' },
]

const DIRECTORIES: Entry[] = [
  { path: '~', label: '홈', target: { section: 'home' } },
  { path: '~/about', label: '소개', target: { section: 'skill' } },
  { path: '~/projects', label: '프로젝트', target: { section: 'project' } },
]

const FILES: Entry[] = [
  { path: '~/about/about.md', label: '소개', target: { section: 'skill' } },
  ...projects.map((project): Entry => ({
    path: `~/projects/${project.id}.md`,
    label: project.name,
    target: { section: 'project', project },
  })),
]

function resolvePath(cwd: string, input: string) {
  const segments = input.startsWith('~') ? [] : cwd.split('/').slice(1)
  for (const part of input.replace(/^~/, '').split('/')) {
    if (part === '..') segments.pop()
    else if (part && part !== '.') segments.push(part)
  }
  return ['~', ...segments].join('/')
}

const find = (entries: Entry[], cwd: string, input: string) => {
  const path = resolvePath(cwd, input).toLowerCase()
  return entries.find((entry) => entry.path.toLowerCase() === path)
}

const shorten = (cwd: string, path: string) =>
  path.startsWith(`${cwd}/`) ? path.slice(cwd.length + 1) : path

function getSuggestions(cwd: string, value: string): Suggestion[] {
  const [, name, space, rest] = value.trimStart().match(/^(\S*)(\s*)(.*)$/) ?? []
  const entries = name === 'cd' ? DIRECTORIES : name === 'cat' ? FILES : null

  if (entries) {
    const query = rest.trim().toLowerCase()
    return entries
      .map((entry) => ({ ...entry, short: name === 'cd' ? entry.path : shorten(cwd, entry.path) }))
      .filter(({ path, short, label }) => [path, short, label].some((text) => text.toLowerCase().includes(query)))
      .map(({ short, label }) => ({ text: `${name} ${short}`, label: short, hint: label, run: true }))
  }
  if (space) return []
  return COMMANDS
    .filter((command) => command.name.startsWith(name) && command.name !== name)
    .map((command) => ({
      text: command.name === 'pwd' ? 'pwd' : `${command.name} `,
      label: command.name,
      hint: command.hint,
      run: command.name === 'pwd',
    }))
}

export default function Prompt({ path, command }: { path: string, command: string }) {
  const navigate = useContext(NavigateContext)
  const listId = useId()
  const [value, setValue] = useState(command)
  const [caret, setCaret] = useState(command.length)
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState(-1)
  const [output, setOutput] = useState('')

  const suggestions = editing ? getSuggestions(path, value) : []

  const change = (next: string, nextCaret = next.length) => {
    setValue(next)
    setCaret(nextCaret)
    setEditing(true)
    setSelected(-1)
    setOutput('')
  }

  const show = (text: string) => {
    setValue(text)
    setCaret(text.length)
    setEditing(false)
    setSelected(-1)
  }
  const reset = () => show(command)
  const clear = () => show('')

  const go = (target: Target) => {
    reset()
    setOutput('')
    navigate(target)
  }

  const run = (text: string) => {
    const line = text.trim()
    if (!line || line === command) return reset()

    const [name, ...args] = line.split(/\s+/)
    const arg = args.join(' ')

    if (name === 'pwd') {
      setOutput(path.replace('~', '/home/daein'))
    } else if (name === 'cd') {
      const entry = find(DIRECTORIES, path, arg || '~')
      if (entry) return go(entry.target)
      setOutput(`cd: ${arg}: 없는 경로입니다`)
    } else if (name === 'cat') {
      const entry = arg && find(FILES, path, arg)
      if (entry) return go(entry.target)
      setOutput(arg ? `cat: ${arg}: 없는 파일입니다` : 'cat: 파일 이름을 입력해 주세요')
    } else {
      setOutput(`${name}: 없는 명령입니다. cat, cd, pwd를 쓸 수 있습니다`)
    }
    clear()
  }

  const choose = (suggestion: Suggestion) => {
    if (suggestion.run) run(suggestion.text)
    else change(suggestion.text)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Enter') {
      event.preventDefault()
      if (suggestions[selected]) choose(suggestions[selected])
      else run(value)
    } else if (event.key === 'Escape') {
      reset()
    } else if (suggestions.length > 0) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        const from = selected === -1 && step === -1 ? 0 : selected
        setSelected((from + step + suggestions.length) % suggestions.length)
      } else if (event.key === 'Tab' && !event.shiftKey) {
        const { text } = suggestions[Math.max(selected, 0)]
        if (text === value) return
        event.preventDefault()
        change(text)
      }
    }
  }

  return (
    <div className="mb-6 font-mono text-base sm:text-sm">
      <div className="flex gap-[1ch] leading-7">
        <span className="shrink-0">
          <span className="text-prompt">daein</span>
          <span className="text-muted">:{path}$</span>
        </span>
        <div className="relative flex-1 min-w-0 min-h-7 whitespace-pre-wrap break-all">
          <span aria-hidden="true">
            {value.slice(0, caret)}
            <span className={`cursor-blink inline-block h-[1.2em] align-[-0.2em] bg-accent ${caret < value.length ? 'w-0.5 -mr-0.5' : 'w-[1ch]'}`}></span>
            {value.slice(caret)}
          </span>
          <input
            data-prompt
            value={value}
            onChange={(event) => change(event.target.value, event.target.selectionStart ?? undefined)}
            onSelect={(event) => setCaret(event.currentTarget.selectionEnd ?? value.length)}
            onFocus={(event) => {
              if (event.target.dataset.fresh) {
                delete event.target.dataset.fresh
                clear()
              }
            }}
            onBlur={reset}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-label="명령어 입력 (cat, cd, pwd)"
            aria-autocomplete="list"
            aria-expanded={suggestions.length > 0}
            aria-controls={listId}
            aria-activedescendant={suggestions[selected] ? `${listId}-${selected}` : undefined}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-transparent selection:bg-transparent selection:text-transparent outline-none! cursor-text"
          />
        </div>
      </div>
      <ul id={listId} role="listbox" aria-label="입력 후보" hidden={suggestions.length === 0} className="mt-2 flex flex-wrap gap-1 [&[hidden]]:hidden">
        {suggestions.map((suggestion, idx) => (
          <li
            key={suggestion.text}
            id={`${listId}-${idx}`}
            role="option"
            aria-selected={idx === selected}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(suggestion)}
            className={`px-2.5 py-1.5 rounded-sm cursor-pointer ${idx === selected ? 'bg-accent text-accent-foreground' : 'bg-accent-soft hover:bg-window-bar'}`}
          >
            {suggestion.label}
            {suggestion.hint && <span className={`ml-2 font-sans text-[13px] ${idx === selected ? '' : 'text-muted'}`}>{suggestion.hint}</span>}
          </li>
        ))}
      </ul>
      <p role="status" className={output ? 'mt-2 break-words' : ''}>{output}</p>
    </div>
  )
}
