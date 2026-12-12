import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { carouselControls, carouselData } from "@zag-js/shared"
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/carousel.css"

export default function Page() {
  const controls = useControls(carouselControls)

  const service = useMachine(carousel.machine, {
    id: useId(),
    spacing: "16px",
    slidesPerPage: 2,
    count: carouselData.length,
    allowMouseDrag: true,
    ...controls.context,
    loop: true,
  })

  const api = carousel.connect(service, normalizeProps)

  const renderSlide = (index: number) => (
    <>
      <img src={carouselData[index]} alt="" />
      <span className="carousel-slide-number">{index + 1}</span>
    </>
  )

  return (
    <>
      <main>
        <div className="carousel">
          <div {...api.getRootProps()}>
            <div {...api.getControlProps()}>
              <button {...api.getPreviousTriggerProps()}>
                <ChevronLeftIcon />
              </button>
              <div {...api.getItemGroupProps()}>
                {api.getClones({ type: "before" }).map((index) => (
                  <div {...api.getItemCloneProps({ index })} key={`before-${index}`} className="carousel-photo">
                    {renderSlide(index)}
                  </div>
                ))}
                {carouselData.map((_, index) => (
                  <div {...api.getItemProps({ index })} key={index} className="carousel-photo">
                    {renderSlide(index)}
                  </div>
                ))}
                {api.getClones({ type: "after" }).map((index) => (
                  <div {...api.getItemCloneProps({ index })} key={`after-${index}`} className="carousel-photo">
                    {renderSlide(index)}
                  </div>
                ))}
              </div>
              <button {...api.getNextTriggerProps()}>
                <ChevronRightIcon />
              </button>
            </div>

            <div className="carousel-footer">
              <button {...api.getAutoplayTriggerProps()}>
                {api.isPlaying ? <PauseIcon /> : <PlayIcon />}
                <span className="sr-only">{api.isPlaying ? "Stop" : "Play"}</span>
              </button>
              <div {...api.getIndicatorGroupProps()}>
                {api.pageSnapPoints.map((_, index) => (
                  <button {...api.getIndicatorProps({ index })} key={index} />
                ))}
              </div>
              <span {...api.getProgressTextProps()}>{api.getProgressText()}</span>
            </div>
          </div>
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} omit={["translations"]} />
      </Toolbar>
    </>
  )
}
