import * as carousel from "@zag-js/carousel"
import { carouselControls, carouselData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-solid"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/carousel.css"

export default function Page() {
  const controls = useControls(carouselControls)

  const props = controls.mergeProps<carousel.Props>({
    id: createUniqueId(),
    spacing: "16px",
    slidesPerPage: 2,
    count: carouselData.length,
    allowMouseDrag: true,
  })

  // Looping is always on here, whatever the control says
  const service = useMachine(carousel.machine, () => ({ ...props(), loop: true }))

  const api = createMemo(() => carousel.connect(service, normalizeProps))

  const renderSlide = (index: number) => (
    <>
      <img src={carouselData[index]} alt="" />
      <span class="carousel-slide-number">{index + 1}</span>
    </>
  )

  return (
    <>
      <main>
        <div class="carousel">
          <div {...api().getRootProps()}>
            <div {...api().getControlProps()}>
              <button {...api().getPreviousTriggerProps()}>
                <ChevronLeftIcon />
              </button>
              <div {...api().getItemGroupProps()}>
                <For each={api().getClones({ type: "before" })}>
                  {(index) => (
                    <div {...api().getItemCloneProps({ index })} class="carousel-photo">
                      {renderSlide(index)}
                    </div>
                  )}
                </For>
                <For each={carouselData}>
                  {(_, index) => (
                    <div {...api().getItemProps({ index: index() })} class="carousel-photo">
                      {renderSlide(index())}
                    </div>
                  )}
                </For>
                <For each={api().getClones({ type: "after" })}>
                  {(index) => (
                    <div {...api().getItemCloneProps({ index })} class="carousel-photo">
                      {renderSlide(index)}
                    </div>
                  )}
                </For>
              </div>
              <button {...api().getNextTriggerProps()}>
                <ChevronRightIcon />
              </button>
            </div>

            <div class="carousel-footer">
              <button {...api().getAutoplayTriggerProps()}>
                <Show when={api().isPlaying} fallback={<PlayIcon />}>
                  <PauseIcon />
                </Show>
                <span class="sr-only">{api().isPlaying ? "Stop" : "Play"}</span>
              </button>
              <div {...api().getIndicatorGroupProps()}>
                <For keyed={false} each={api().pageSnapPoints}>
                  {(_, index) => <button {...api().getIndicatorProps({ index })} />}
                </For>
              </div>
              <span {...api().getProgressTextProps()}>{api().getProgressText()}</span>
            </div>
          </div>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} omit={["translations"]} />
      </Toolbar>
    </>
  )
}
