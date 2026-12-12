import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from "react-icons/lu"
import styles from "../../styles/machines/carousel.module.css"
import { Button, Log, Row, Stack } from "./shared"

const photo = (id: number, w = 600, h = 400) =>
  `https://picsum.photos/id/${id}/${w}/${h}`

const items = [1015, 1016, 1018, 1036, 1039].map((id, index) => ({
  id,
  src: photo(id),
  thumb: photo(id, 120, 80),
  alt: `Landscape ${index + 1}`,
}))

function useCarousel(props: Partial<carousel.Props> = {}) {
  const service = useMachine(carousel.machine, {
    id: useId(),
    count: items.length,
    ...props,
  })
  return carousel.connect(service, normalizeProps)
}

function Slides(props: {
  api: carousel.Api
  autoplay?: boolean
  indicators?: boolean
  widths?: string[]
  snapAlign?: "start" | "center" | "end"
  clones?: boolean
  footer?: React.ReactNode
}) {
  const { api, widths, indicators = true } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <button className={styles.PrevTrigger} {...api.getPreviousTriggerProps()}>
        <LuChevronLeft />
      </button>
      <div className={styles.ItemGroup} {...api.getItemGroupProps()}>
        {props.clones &&
          api.getClones({ type: "before" }).map((index) => (
            <div
              key={`before-${index}`}
              className={styles.Item}
              {...api.getItemCloneProps({ index })}
            >
              <img src={items[index].src} alt="" draggable={false} />
            </div>
          ))}
        {items.map((item, index) => {
          const itemProps = api.getItemProps({
            index,
            snapAlign: props.snapAlign,
          })
          return (
            <div
              key={index}
              className={styles.Item}
              {...itemProps}
              style={{ ...itemProps.style, width: widths?.[index] }}
            >
              <img src={item.src} alt={item.alt} draggable={false} />
            </div>
          )
        })}
        {props.clones &&
          api.getClones({ type: "after" }).map((index) => (
            <div
              key={`after-${index}`}
              className={styles.Item}
              {...api.getItemCloneProps({ index })}
            >
              <img src={items[index].src} alt="" draggable={false} />
            </div>
          ))}
      </div>
      <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
        <LuChevronRight />
      </button>
      {(indicators || props.autoplay) && (
        <div className={styles.Control} {...api.getControlProps()}>
          {indicators && (
            <div
              className={styles.IndicatorGroup}
              {...api.getIndicatorGroupProps()}
            >
              {api.pageSnapPoints.map((_, index) => (
                <button
                  key={index}
                  className={styles.Indicator}
                  {...api.getIndicatorProps({ index })}
                />
              ))}
            </div>
          )}
          {props.autoplay && (
            <button
              className={styles.AutoplayTrigger}
              {...api.getAutoplayTriggerProps()}
            >
              {api.isPlaying ? <LuPause /> : <LuPlay />}
            </button>
          )}
        </div>
      )}
      {props.footer}
    </div>
  )
}

export function CarouselVertical() {
  const api = useCarousel({ orientation: "vertical" })
  return <Slides api={api} />
}

export function CarouselControlled() {
  const [page, setPage] = useState(0)
  const api = useCarousel({
    page,
    onPageChange(details) {
      setPage(details.page)
    },
  })
  return (
    <Stack align="center">
      <Slides api={api} />
      <Row>
        <Button onClick={() => setPage(0)}>First</Button>
        <Button onClick={() => setPage(items.length - 1)}>Last</Button>
      </Row>
      <Log label="page" value={page} />
    </Stack>
  )
}

export function CarouselSlidesPerPage() {
  const api = useCarousel({ slidesPerPage: 2, spacing: "8px" })
  return <Slides api={api} />
}

export function CarouselSlidesPerMove() {
  const api = useCarousel({
    slidesPerPage: 3,
    slidesPerMove: 2,
    spacing: "8px",
  })
  return <Slides api={api} />
}

export function CarouselLoop() {
  const api = useCarousel({ loop: true })
  return <Slides api={api} />
}

export function CarouselSeamlessLoop() {
  const api = useCarousel({
    loop: true,
    slidesPerPage: 2,
    spacing: "8px",
    allowMouseDrag: true,
  })
  return <Slides api={api} clones />
}

export function CarouselAutoSize() {
  const api = useCarousel({ autoSize: true, spacing: "8px" })
  return <Slides api={api} widths={["60%", "35%", "80%", "45%", "55%"]} />
}

export function CarouselMouseDrag() {
  const [status, setStatus] = useState("—")
  const api = useCarousel({
    allowMouseDrag: true,
    onDragStatusChange(details) {
      setStatus(details.type)
    },
  })
  return (
    <Stack align="center">
      <Slides api={api} />
      <Log label="onDragStatusChange" value={status} />
    </Stack>
  )
}

export function CarouselAutoplay() {
  const [status, setStatus] = useState("—")
  const api = useCarousel({
    autoPlay: { delay: 2000 },
    loop: true,
    onPlayingChange(details) {
      setStatus(
        `${details.playing ? "playing" : "stopped"} (${details.reason ?? "—"})`,
      )
    },
  })
  return (
    <Stack align="center">
      <Slides api={api} autoplay />
      <Log label="onPlayingChange" value={status} />
    </Stack>
  )
}

export function CarouselAutoplayControlled() {
  const [playing, setPlaying] = useState(true)
  const api = useCarousel({
    autoPlay: { delay: 2000 },
    loop: true,
    playing,
    onPlayingChange(details) {
      setPlaying(details.playing)
    },
  })
  return (
    <Stack align="center">
      <Slides api={api} autoplay />
      <Row>
        <Button onClick={() => setPlaying(true)}>Play</Button>
        <Button onClick={() => setPlaying(false)}>Stop</Button>
      </Row>
      <Log label="playing" value={String(playing)} />
    </Stack>
  )
}

export function CarouselSnapAlign() {
  const [align, setAlign] = useState<"start" | "center" | "end">("center")
  const api = useCarousel({ autoSize: true, spacing: "8px" })
  return (
    <Stack align="center">
      <Row>
        {(["start", "center", "end"] as const).map((value) => (
          <Button
            key={value}
            aria-pressed={align === value}
            onClick={() => setAlign(value)}
          >
            {value}
          </Button>
        ))}
      </Row>
      <Slides
        api={api}
        snapAlign={align}
        widths={["75%", "75%", "75%", "75%", "75%"]}
      />
    </Stack>
  )
}

export function CarouselThumbnails() {
  const api = useCarousel()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <button className={styles.PrevTrigger} {...api.getPreviousTriggerProps()}>
        <LuChevronLeft />
      </button>
      <div className={styles.ItemGroup} {...api.getItemGroupProps()}>
        {items.map((item, index) => (
          <div
            key={index}
            className={styles.Item}
            {...api.getItemProps({ index })}
          >
            <img src={item.src} alt={item.alt} draggable={false} />
          </div>
        ))}
      </div>
      <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
        <LuChevronRight />
      </button>
      <div className={styles.Thumbnails}>
        {items.map((item, index) => (
          <button
            key={index}
            className={styles.Thumbnail}
            aria-label={`Show ${item.alt}`}
            aria-current={api.page === index || undefined}
            onClick={() => api.scrollToIndex(index)}
          >
            <img src={item.thumb} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function CarouselProgress() {
  const api = useCarousel()
  const progress = (api.page + 1) / api.pageSnapPoints.length
  return (
    <Slides
      indicators={false}
      api={api}
      footer={
        <div className={styles.Progress}>
          <div className={styles.ProgressTrack}>
            <div
              className={styles.ProgressBar}
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className={styles.ProgressText} {...api.getProgressTextProps()}>
            {api.getProgressText()}
          </span>
        </div>
      }
    />
  )
}

export function CarouselProgrammatic() {
  const api = useCarousel()
  return (
    <Stack align="center">
      <Slides api={api} />
      <Row>
        <Button onClick={() => api.scrollTo(0)}>First</Button>
        <Button onClick={() => api.scrollToIndex(2)}>Slide 3</Button>
        <Button
          onClick={() => api.scrollTo(api.pageSnapPoints.length - 1, true)}
        >
          Last, instantly
        </Button>
      </Row>
    </Stack>
  )
}

export const carouselExamples = {
  CarouselSnapAlign,
  CarouselThumbnails,
  CarouselProgress,
  CarouselProgrammatic,
  CarouselVertical,
  CarouselControlled,
  CarouselSlidesPerPage,
  CarouselSlidesPerMove,
  CarouselLoop,
  CarouselSeamlessLoop,
  CarouselAutoSize,
  CarouselMouseDrag,
  CarouselAutoplay,
  CarouselAutoplayControlled,
}
