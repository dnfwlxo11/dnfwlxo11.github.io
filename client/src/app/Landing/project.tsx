import { Ref, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import ProjectDetail from "@/component/projectDetail"
import Prompt from "@/component/prompt"
import { tabClass, WindowFrame } from "@/component/window"
import projects, { type Project } from "@/data/projects"

export type ProjectHandle = {
  open: (project: Project) => void,
  showList: () => void,
}

const running = projects.filter((project) => project.period_end === '운영중')
const archived = projects.filter((project) => project.period_end !== '운영중')

function externalLinks(project: Project) {
  return [
    { label: '사이트', href: project.link },
    { label: 'App Store', href: project.app?.ios },
    { label: 'Google Play', href: project.app?.android },
  ].filter((link) => link.href)
}

function Logo({ project, className }: { project: Project, className: string }) {
  return (
    <div
      className={`shrink-0 rounded-sm border border-border bg-center bg-contain bg-no-repeat ${className}`}
      style={{
        backgroundColor: project.logoBg || '#ffffff',
        backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH}/project/${project.id}/logo.png)`,
      }}
    ></div>
  )
}

function GroupHeading({ title, count }: { title: string, count: number }) {
  return (
    <div className="flex items-baseline justify-between mb-4 pt-6 border-t border-border">
      <h3 className="text-xl font-bold">{title}</h3>
      <span className="font-mono text-xs text-muted">{count}개</span>
    </div>
  )
}

export default function Project({ ref }: { ref?: Ref<ProjectHandle> }) {
  const [tabs, setTabs] = useState<Project[]>([])
  const [active, setActive] = useState<Project | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const activeTabRef = useRef<HTMLButtonElement>(null)
  const mounted = useRef(false)

  const focusPrompt = () => {
    const previous = document.activeElement
    const fromPrompt = previous instanceof HTMLElement && previous.matches('[data-prompt]')
    if (fromPrompt) previous.blur()

    if (window.matchMedia('(pointer: coarse)').matches) return

    const prompts = frameRef.current?.querySelectorAll<HTMLInputElement>('[data-prompt]') ?? []
    const prompt = [...prompts].find((input) => input.offsetParent)
    if (!prompt) return
    if (fromPrompt) prompt.dataset.fresh = 'true'
    prompt.focus({ preventScroll: true })
    prompt.setSelectionRange(prompt.value.length, prompt.value.length)
  }

  const alignFrame = () => {
    const frame = frameRef.current
    if (!frame) return
    const { top } = frame.getBoundingClientRect()
    if (top < 64 || top > window.innerHeight * 0.4) frame.scrollIntoView()
  }

  const activate = (next: Project | null) => {
    if (next !== active) return setActive(next)
    alignFrame()
    focusPrompt()
  }

  const open = (project: Project) => {
    if (!tabs.includes(project)) setTabs([...tabs, project])
    activate(project)
  }

  const closeTab = (project: Project) => {
    const idx = tabs.indexOf(project)
    const rest = tabs.filter((tab) => tab !== project)
    setTabs(rest)
    if (project === active) activate(rest[Math.min(idx, rest.length - 1)] ?? null)
    else focusPrompt()
  }

  useImperativeHandle(ref, () => ({ open, showList: () => activate(null) }))

  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const frame = frameRef.current
    const tab = activeTabRef.current
    if (!frame || !tab) return

    alignFrame()

    focusPrompt()
    const bar = tab.closest('[data-tabs]')?.parentElement
    const item = tab.parentElement
    if (bar && item) bar.scrollLeft = active === null ? 0 : item.offsetLeft - bar.offsetLeft - 40
  }, [active])

  return (
    <>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">개인 프로젝트</h2>
        <p className="mt-3 text-base text-muted leading-relaxed">
          대학생 시절부터 해왔던 보여주기위함보다 내가 필요하거나 해보고 싶어 진행했던 프로젝트입니다.
        </p>
      </div>
      <WindowFrame
        ref={frameRef}
        tabs={
          <div data-tabs role="group" aria-label="열린 프로젝트" className="flex">
            <div className={tabClass(active === null)}>
              <button
                type="button"
                ref={active === null ? activeTabRef : undefined}
                aria-current={active === null || undefined}
                onClick={() => activate(null)}
                className="h-full px-5 sm:px-8 cursor-pointer -outline-offset-2!"
              >
                projects/
              </button>
            </div>
            {tabs.map((project) => (
              <div key={project.id} className={tabClass(active === project)}>
                <button
                  type="button"
                  ref={active === project ? activeTabRef : undefined}
                  aria-current={active === project || undefined}
                  onClick={() => activate(project)}
                  className="h-full pl-5 pr-2 cursor-pointer -outline-offset-2!"
                >
                  {project.id}.md
                </button>
                <button
                  type="button"
                  aria-label={`${project.name} 탭 닫기`}
                  onClick={() => closeTab(project)}
                  className="grid place-items-center w-7 h-7 mr-2 rounded-sm text-base text-muted cursor-pointer hover:bg-accent-soft hover:text-foreground"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        }
      >
        <div hidden={active !== null}>
          <Prompt path="~/projects" command="ls -l" />
          <GroupHeading title="운영중" count={running.length} />
          <ul className="grid gap-4">
            {running.map((project) => (
              <li key={project.id} className="relative flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 p-4 sm:p-5 rounded-sm border border-border transition-colors hover:border-window-border hover:bg-accent-soft">
                <Logo project={project} className="w-full sm:w-60 aspect-[16/9]" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-2xl font-bold">
                    <button type="button" onClick={() => open(project)} className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-sm">
                      {project.name}
                    </button>
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-muted">{project.desc}</p>
                  <p className="mt-3 font-mono text-xs leading-relaxed text-accent">
                    {project.stack.map((stack) => stack.name).join(' · ')}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted">{project.period_start} ~</p>
                  {project.app && (
                    <p className="mt-1 font-mono text-xs text-prompt">{project.app.released} iOS·Android 앱 출시</p>
                  )}
                </div>
                <div className="flex flex-wrap sm:flex-col gap-2">
                  {externalLinks(project).map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.name} ${label} 열기`}
                      className="relative z-1 inline-flex items-center justify-between gap-2 min-h-11 px-4 rounded-sm border border-window-border bg-surface text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                      {label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <GroupHeading title="지난 프로젝트" count={archived.length} />
          </div>
          <ul className="-mx-3">
            {archived.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => open(project)}
                  className="w-full flex items-center gap-4 sm:gap-5 p-3 rounded-sm text-left cursor-pointer transition-colors hover:bg-accent-soft"
                >
                  <Logo project={project} className="w-20 h-14" />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold">{project.name}</span>
                    <span className="block mt-0.5 text-sm leading-snug text-muted">{project.desc}</span>
                  </span>
                  <span className="hidden md:block w-44 font-mono text-xs text-accent">
                    {project.stack.map((stack) => stack.name).join(' · ')}
                  </span>
                  <span className="font-mono text-xs text-muted">{project.period_start.slice(0, 4)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {tabs.map((project) => (
          <div key={project.id} hidden={active !== project}>
            <Prompt path="~/projects" command={`cat ${project.id}.md`} />
            <ProjectDetail project={project} />
          </div>
        ))}
      </WindowFrame>
    </>
  )
}
