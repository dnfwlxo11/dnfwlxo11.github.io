import { useEffect, useRef, useState } from "react"
import ThemeToggle from "@/component/themeToggle"

const sections = [
  { id: 'home', label: '홈', path: '~' },
  { id: 'skill', label: '소개', path: '~/about' },
  { id: 'project', label: '프로젝트', path: '~/projects' },
]

const ACTIVE_LINE = 200

export default function Forword() {
  const [active, setActive] = useState('home')

  const clicked = useRef(false)

  useEffect(() => {
    const updateActive = () => {
      if (clicked.current) return

      const { scrollHeight, clientHeight } = document.documentElement
      const maxScroll = scrollHeight - clientHeight
      const starts = sections.map(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top ?? 0
        return Math.max(0, top + window.scrollY - ACTIVE_LINE)
      })

      const last = starts[starts.length - 1]
      const scale = last > maxScroll - 2 ? Math.max(0, maxScroll - 2) / last : 1
      const current = window.scrollY <= 0 ? 0 : starts.findLastIndex((start) => start * scale <= window.scrollY)
      setActive(sections[Math.max(current, 0)].id)
    }

    const release = () => { clicked.current = false }
    const releaseEvents = ['wheel', 'touchmove', 'pointerdown', 'keydown']

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    releaseEvents.forEach((name) => window.addEventListener(name, release, { passive: true }))
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
      releaseEvents.forEach((name) => window.removeEventListener(name, release))
    }
  }, [])

  const currentPath = sections.find(({ id }) => id === active)?.path

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto h-14 sm:h-16 px-4 sm:px-8 flex items-center gap-3 sm:gap-6">
        <a href="#home" aria-label="임대인 홈" className="mr-auto font-mono text-sm sm:text-base font-semibold">
          <span className="text-prompt">daein</span>
          <span className="hidden sm:inline font-normal text-muted">:{currentPath}</span>
        </a>
        <nav aria-label="주 메뉴" className="self-stretch flex gap-5 sm:gap-8">
          {sections.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => {
                clicked.current = true
                setActive(id)
              }}
              aria-current={active === id ? 'location' : undefined}
              className={`-mb-px flex items-center border-b-2 text-sm sm:text-base transition-colors hover:text-foreground ${active === id ? 'border-accent text-foreground font-semibold' : 'border-transparent text-muted'}`}
            >
              {label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}
