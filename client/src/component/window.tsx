import { ReactNode, Ref } from "react"

export const tabClass = (active: boolean) =>
  `-mb-px flex items-center shrink-0 border-r border-t-2 border-r-border transition-colors ${active ? 'border-t-accent bg-surface' : 'border-t-transparent border-b border-b-border text-muted hover:text-foreground'}`

export function WindowFrame({ tabs, children, ref }: { tabs: ReactNode, children: ReactNode, ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="scroll-mt-20 border border-window-border rounded-sm overflow-clip bg-surface">
      <div className="bg-window-bar border-b border-border font-mono text-[13px]">
        <div className="flex h-10 -mb-px pb-px overflow-x-auto [scrollbar-width:none]">{tabs}</div>
      </div>
      <div className="px-5 sm:px-8 pt-6 pb-8">{children}</div>
    </div>
  )
}

type WindowProps = {
  file: string,
  path: string,
  command: string,
  children: ReactNode,
}

export default function Window({ file, path, command, children }: WindowProps) {
  return (
    <WindowFrame tabs={<span className={`${tabClass(true)} px-5 sm:px-8`}>{file}</span>}>
      <p className="mb-6 font-mono text-[13px] sm:text-sm">
        <span className="text-prompt">daein</span>
        <span className="text-muted">:{path}$</span> {command}
      </p>
      {children}
    </WindowFrame>
  )
}
