import { ReactNode, useEffect, useMemo, useState } from "react"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import rehypeRaw from 'rehype-raw'
import Badge from "./badge"
import type { Project } from "@/data/projects"

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

type Shot = { alt: string, src: string }
type Feature = { title: string, text: string, shots: Shot[] }
type Section = { title: string, text: string, features: Feature[] }

const splitTitle = (chunk: string) => {
  const [title, ...rest] = chunk.split('\n')
  return { title: title.trim(), text: rest.join('\n').trim() }
}

function parseSections(markdown: string): Section[] {
  return markdown.replace(/\r\n/g, '\n').split(/^## /m).slice(1).map((chunk) => {
    const [head, ...items] = chunk.split(/^### /m)
    return {
      ...splitTitle(head),
      features: items.map((item) => {
        const { title, text } = splitTitle(item)
        const shots = [...text.matchAll(/!\[(.*?)\]\((.*?)\)/g)].map(([, alt, src]) => ({ alt, src }))
        return { title, text: text.replace(/!\[.*?\]\(.*?\)/g, '').trim(), shots }
      }),
    }
  })
}

const markdownComponents = {
  p: (props: React.ComponentPropsWithoutRef<'p'>) => <p className="mb-3 last:mb-0" {...props} />,
  strong: (props: React.ComponentPropsWithoutRef<'strong'>) => <strong className="font-semibold" {...props} />,
  a: (props: React.ComponentPropsWithoutRef<'a'>) => <a className="text-accent underline" target="_blank" {...props} />,
  ul: (props: React.ComponentPropsWithoutRef<'ul'>) => <ul className="flex flex-col gap-1.5" {...props} />,
  ol: (props: React.ComponentPropsWithoutRef<'ol'>) => <ol className="list-decimal pl-5 flex flex-col gap-1.5" {...props} />,
}

function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
      {children}
    </ReactMarkdown>
  )
}

function Screenshot({ shot, caption }: { shot: Shot, caption: boolean }) {
  return (
    <figure className="min-w-0">
      <a
        href={`${BASE_PATH}${shot.src}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`${shot.alt} 크게 보기`}
        className="block w-fit mx-auto"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${BASE_PATH}${shot.src}`} alt={shot.alt} className="block max-w-full max-h-[460px] rounded-sm" />
      </a>
      {caption && <figcaption className="mt-2 text-center text-sm text-muted">{shot.alt}</figcaption>}
    </figure>
  )
}

function FeatureRow({ feature: { title, text, shots } }: { feature: Feature }) {
  return (
    <li className="py-8 border-t border-border grid md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_340px] gap-x-10 gap-y-5">
      <div className="md:order-last">
        <h5 className="text-xl font-bold">{title}</h5>
        <div className="mt-3 text-[15px] leading-7 text-muted"><Markdown>{text}</Markdown></div>
      </div>
      <div className={`self-start p-3 sm:p-4 rounded-sm border border-border bg-background ${shots.length > 1 ? 'grid grid-cols-2 gap-4 items-center' : ''}`}>
        {shots.map((shot) => <Screenshot key={shot.src} shot={shot} caption={shots.length > 1} />)}
      </div>
    </li>
  )
}

function Info({ label, children }: { label: string, children: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </>
  )
}

export default function ProjectDetail({ project }: { project: Project }) {
  const [markdown, setMarkdown] = useState('')
  const [intro, ...sections] = useMemo(() => parseSections(markdown), [markdown])

  useEffect(() => {
    let cancelled = false
    fetch(`${BASE_PATH}${project.descMd}`, { cache: 'no-cache' })
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setMarkdown(text)
      })
    return () => { cancelled = true }
  }, [project])

  const links = [
    { label: '사이트', href: project.link },
    { label: 'App Store', href: project.app?.ios },
    { label: 'Google Play', href: project.app?.android },
    { label: '소스 코드', href: project.github },
  ].filter((link) => link.href)

  return (
    <article className={markdown ? '' : 'min-h-dvh'}>
      <div className="grid md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px] gap-x-10 gap-y-6">
        <div>
          <h3 className="text-3xl sm:text-4xl font-bold tracking-tight">{project.name}</h3>
          <p className="mt-2 text-lg">{project.desc}</p>
          {intro && <div className="mt-4 max-w-2xl text-[15px] leading-7 text-muted"><Markdown>{intro.text}</Markdown></div>}
          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
              {links.map(({ label, href }, idx) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 min-h-11 px-4 rounded-sm ${idx === 0 ? 'bg-accent text-accent-foreground transition-opacity hover:opacity-85' : 'border border-window-border transition-colors hover:bg-accent-soft'}`}
                >
                  {label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <dl className="self-start p-5 rounded-sm bg-accent-soft grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5 text-sm">
          <Info label="종류">{project.kind}</Info>
          <Info label="기간">{project.period_start} ~ {project.period_end}</Info>
          {project.app && <Info label="앱 출시">{project.app.released}</Info>}
          <Info label="스택">
            <span className="flex flex-wrap gap-1.5">
              {project.stack.map((stack) => <Badge key={stack.name} type={stack.type}>{stack.name}</Badge>)}
            </span>
          </Info>
        </dl>
      </div>

      {sections.map(({ title, text, features }) => (
        features.length > 0 ? (
          <section key={title} className="mt-8">
            <h4 className="sr-only">{title}</h4>
            <ul>
              {features.map((feature) => <FeatureRow key={feature.title} feature={feature} />)}
            </ul>
          </section>
        ) : (
          <section key={title} className="pt-8 border-t border-border">
            <h4 className="text-xl font-bold">{title}</h4>
            <div className="mt-3 text-[15px] leading-7 text-muted"><Markdown>{text}</Markdown></div>
          </section>
        )
      ))}
    </article>
  )
}
