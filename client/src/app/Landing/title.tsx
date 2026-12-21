import Window from '@/component/window'
import projects from '@/data/projects'

const PIXEL_NAME = [
  '###...###..#####.#####.#...#',
  '#..#.#...#.#.......#...##..#',
  '#..#.#####.####....#...#.#.#',
  '#..#.#...#.#.......#...#..##',
  '###..#...#.#####.#####.#...#',
]

function PixelName() {
  return (
    <svg viewBox="0 0 28 5" className="w-full max-w-64 text-accent" shapeRendering="crispEdges" aria-hidden="true">
      {PIXEL_NAME.flatMap((row, y) => [...row].map((cell, x) => (
        cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null
      )))}
    </svg>
  )
}

export default function title() {
  const running = projects.filter((project) => project.period_end === '운영중')
  const apps = projects.filter((project) => project.app)

  const profile = [
    ['projects', `${projects.length}개`],
    ['running', running.map((project) => project.name).join(', ')],
    ['apps', apps.map((project) => `${project.name} (iOS, Android)`).join(', ')],
  ]

  return (
    <Window file="profile" path="~" command="whoami">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14 items-center lg:py-6">
        <div>
          <h1 className="text-3xl sm:text-[44px] font-bold tracking-tight leading-tight">
            안녕하세요, <br className="sm:hidden" /><span className="text-accent">임대인</span>입니다.
          </h1>
          <div className="mt-6 max-w-xl flex flex-col gap-2 leading-relaxed text-base sm:text-lg text-muted">
            <p>끊임없이 배우며 즐거움을 얻고 성장에 쾌감을 얻습니다.</p>
            <p>프론트엔드 개발자로 일하고 있으며 전반적인 IT 기술들을 관심있게 바라보며 습득하고 사용하려 노력합니다.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <a href="#project" className="inline-flex items-center min-h-11 px-5 rounded-sm bg-accent text-accent-foreground transition-opacity hover:opacity-85">
              프로젝트 보기
            </a>
            <a
              href="https://github.com/dnfwlxo11"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-11 px-5 rounded-sm border border-window-border transition-colors hover:bg-accent-soft"
            >
              GitHub
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="pt-8 border-t lg:pt-0 lg:border-t-0 lg:py-2 lg:pl-10 lg:border-l border-border">
          <PixelName />
          <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 font-mono text-[13px]">
            {profile.map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="text-prompt">{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Window>
  );
}
