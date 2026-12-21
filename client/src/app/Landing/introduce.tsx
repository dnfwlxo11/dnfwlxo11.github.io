import Window from '@/component/window'

export default function introduce() {
  return (
    <Window file="about.md" path="~/about" command="cat about.md">
      <div className="grid lg:grid-cols-2 gap-6 lg:gap-14">
        <h2 className="font-bold text-xl sm:text-2xl leading-relaxed">
          프론트엔드를 중심으로 다양한 프로젝트를 경험하며, 필요에 따라 그 외의 영역까지 다뤄가며 <span className="text-accent">풀스택 역량</span>을 지향하고 있습니다.
        </h2>
        <div className="flex flex-col gap-3 text-base leading-relaxed text-muted">
          <p>저는 프론트엔드 개발을 중심으로 사용자 경험과 효율적인 인터페이스 구현에 집중해왔습니다.</p>
          <p>하지만 프로젝트를 진행하며 필요에 따라 그 외의 영역도 함께 다뤄오며 서비스 전반을 이해하고, 보다 유연한 개발자가 되기 위해 역량을 넓혀가고 있습니다.</p>
        </div>
      </div>
    </Window>
  )
}
