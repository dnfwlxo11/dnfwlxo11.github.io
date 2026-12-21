import { ReactNode, useEffect, useState } from "react"
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import rehypeRaw from 'rehype-raw'
import Badge from "./badge"
import type { Project } from "@/data/projects"

const markdownComponents = {
  p: (props: React.ComponentPropsWithoutRef<'p'>) => <p className="mb-3 last:mb-0" {...props} />,
  strong: (props: React.ComponentPropsWithoutRef<'strong'>) => <strong className="font-semibold" {...props} />,
  a: (props: React.ComponentPropsWithoutRef<'a'>) => <a className="text-accent underline" target="_blank" {...props} />,
  ul: (props: React.ComponentPropsWithoutRef<'ul'>) => <ul className="list-disc pl-5 mb-3" {...props} />,
  ol: (props: React.ComponentPropsWithoutRef<'ol'>) => <ol className="list-decimal pl-5 mb-3" {...props} />,
  h1: (props: React.ComponentPropsWithoutRef<'h1'>) => <h1 className="text-xl font-bold mb-3" {...props} />,
  h2: (props: React.ComponentPropsWithoutRef<'h2'>) => <h2 className="text-lg font-bold mb-2" {...props} />,
  h3: (props: React.ComponentPropsWithoutRef<'h3'>) => <h3 className="text-base font-bold mb-2" {...props} />,
  img: (props: React.ComponentPropsWithoutRef<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={`${process.env.NEXT_PUBLIC_BASE_PATH}${props.src}`}
      className="w-full object-contain my-3"
    />
  ),
  table: (props: React.ComponentPropsWithoutRef<'table'>) => (
    <div className="overflow-x-auto my-3">
      <table className="w-full table-fixed border-collapse" {...props} />
    </div>
  ),
  thead: (props: React.ComponentPropsWithoutRef<'thead'>) => <thead {...props} />,
  th: (props: React.ComponentPropsWithoutRef<'th'>) => (
    <th className="border border-border p-2 text-center text-sm text-muted font-medium" {...props} />
  ),
  td: (props: React.ComponentPropsWithoutRef<'td'>) => (
    <td className="border border-border p-2 align-middle" {...props} />
  ),
}

function Row({ icon, label, children }: { icon: string, label: string, children: ReactNode }) {
  return (
    <div className="sm:flex gap-4">
      <dt className="w-16 shrink-0 flex items-center gap-1.5 h-7 text-muted">
        <Image unoptimized className="icon-mono w-4 h-4" width={16} height={16} src={`${process.env.NEXT_PUBLIC_BASE_PATH}/icons/${icon}.svg`} alt="" />
        {label}
      </dt>
      <dd className="min-w-0 leading-7 break-words">{children}</dd>
    </div>
  )
}

function ExternalLink({ href, children }: { href: string, children: ReactNode }) {
  return <a href={href} className="text-accent hover:underline underline-offset-4 break-all" target="_blank" rel="noreferrer">{children}</a>
}

export default function ProjectDetail({ project }: { project: Project }) {
  const [descMdContent, setDescMdContent] = useState('')

  useEffect(() => {
    let cancelled = false
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}${project.descMd}`)
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setDescMdContent(text)
      })
    return () => { cancelled = true }
  }, [project])

  return (
    <article className={descMdContent ? '' : 'min-h-dvh'}>
      <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10 pb-8 border-b border-border">
        <div
          className="w-full md:w-80 shrink-0 aspect-[16/9] rounded-sm border border-border bg-center bg-contain bg-no-repeat"
          style={{
            backgroundColor: project.logoBg || '#ffffff',
            backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH}/project/${project.id}/logo.png)`,
          }}
        ></div>
        <div className="min-w-0">
          <h3 className="mb-4 text-2xl sm:text-[28px] font-bold">{project.name}</h3>
          <dl className="flex flex-col gap-2 text-[15px]">
            <Row icon="description" label="소개">{project.desc}</Row>
            <Row icon="calendar_month" label="기간">{project.period_start} ~ {project.period_end}</Row>
            <Row icon="code" label="스택">
              <span className="flex flex-wrap items-center gap-1.5 min-h-7">
                {project.stack.map((stack) => <Badge key={stack.name} type={stack.type}>{stack.name}</Badge>)}
              </span>
            </Row>
            {project.github && <Row icon="github" label="코드"><ExternalLink href={project.github}>{project.github}</ExternalLink></Row>}
            {project.link && <Row icon="link" label="링크"><ExternalLink href={project.link}>{project.link}</ExternalLink></Row>}
            {project.app && (
              <Row icon="link" label="앱">
                <span className="flex flex-wrap gap-x-4">
                  <ExternalLink href={project.app.ios}>App Store</ExternalLink>
                  <ExternalLink href={project.app.android}>Google Play</ExternalLink>
                  <span className="text-muted">{project.app.released} 출시</span>
                </span>
              </Row>
            )}
          </dl>
        </div>
      </div>
      <div className="max-w-3xl mx-auto pt-8 leading-7">
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} rehypePlugins={[rehypeRaw]} components={markdownComponents}>
          {descMdContent}
        </ReactMarkdown>
      </div>
    </article>
  )
}
