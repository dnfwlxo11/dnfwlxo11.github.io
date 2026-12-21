import Title from "./title";
import Introduce from "./introduce";
import Project, { type ProjectHandle } from "./project";
import { useRef } from "react";
import { NavigateContext, type Target } from "@/component/prompt";

export default function Landing() {
  const projectRef = useRef<ProjectHandle>(null)

  const navigate = ({ section, project }: Target) => {
    if (section !== 'project') document.getElementById(section)?.scrollIntoView()
    else if (project) projectRef.current?.open(project)
    else projectRef.current?.showList()
  }

  return (
    <NavigateContext value={navigate}>
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24 flex flex-col gap-10 sm:gap-16">
        <section id="home" aria-label="홈">
          <Title></Title>
        </section>
        <section id="skill" aria-label="소개">
          <Introduce></Introduce>
        </section>
        <section id="project" aria-label="프로젝트">
          <Project ref={projectRef}></Project>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 flex flex-wrap justify-between gap-4 font-mono text-xs text-muted">
          <a href="https://github.com/dnfwlxo11" target="_blank" rel="noreferrer" className="hover:text-foreground">
            github.com/dnfwlxo11
          </a>
          <span>© 임대인</span>
        </div>
      </footer>
    </NavigateContext>
  )
}
