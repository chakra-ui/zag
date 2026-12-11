import * as marquee from "@zag-js/marquee"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/marquee.module.css"
import { logos } from "./marquee-logos"
import { Ghost, Log, Logs, Row, Stack } from "./shared"

const headlines = [
  { text: "Version 2.4 adds keyboard shortcuts", href: "#release" },
  { text: "New region: Frankfurt", href: "#regions" },
  { text: "Maintenance on Sunday at 02:00 UTC", href: "#status" },
  { text: "The migration guide is out", href: "#guide" },
]

const testimonials = [
  {
    name: "Ada Okafor",
    handle: "@adabuilds",
    text: "Swapped our hand-rolled dropdown for this in an afternoon. Keyboard support just works.",
  },
  {
    name: "Mei Tanaka",
    handle: "@meitanaka",
    text: "Headless done right. We kept our design system and dropped 2k lines of focus logic.",
  },
  {
    name: "Jonas Weber",
    handle: "@jweber",
    text: "Same component in React and Vue with one state machine. Our two teams finally agree.",
  },
  {
    name: "Priya Shah",
    handle: "@priyacodes",
    text: "Screen reader testing went from a week of fixes to a couple of small tweaks.",
  },
]

function useMarquee(props: Partial<marquee.Props> = {}) {
  const service = useMachine(marquee.machine, {
    id: useId(),
    spacing: "3rem",
    speed: 40,
    autoFill: true,
    ...props,
  })
  return marquee.connect(service, normalizeProps)
}

function Hint(props: { children: React.ReactNode }) {
  return <p className={styles.Hint}>{props.children}</p>
}

function Contents(props: { api: marquee.Api; children: React.ReactNode }) {
  const { api } = props
  return (
    <div {...api.getViewportProps()}>
      {Array.from({ length: api.contentCount }).map((_, index) => (
        <div
          key={index}
          className={styles.Content}
          {...api.getContentProps({ index })}
        >
          {props.children}
        </div>
      ))}
    </div>
  )
}

function LogoItems(props: { api: marquee.Api; items?: typeof logos }) {
  const { api, items = logos } = props
  return items.map((Logo, index) => (
    <div key={index} className={styles.Logo} {...api.getItemProps()}>
      <Logo role="img" aria-label="Logoipsum" />
    </div>
  ))
}

function Logos(props: { api: marquee.Api; edges?: boolean }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {props.edges && (
        <div className={styles.Edge} {...api.getEdgeProps({ side: "start" })} />
      )}
      <Contents api={api}>
        <LogoItems api={api} />
      </Contents>
      {props.edges && (
        <div className={styles.Edge} {...api.getEdgeProps({ side: "end" })} />
      )}
    </div>
  )
}

export function MarqueeAutoFill() {
  const api = useMarquee({ autoFill: true })
  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Contents api={api}>
          <LogoItems api={api} items={logos.slice(0, 3)} />
        </Contents>
      </div>
      <Logs>
        <Log label="autoFill" value="true" />
        <Log label="contentCount" value={api.contentCount} />
      </Logs>
    </Stack>
  )
}

export function MarqueeSide() {
  const [side, setSide] = useState<"start" | "end">("start")
  const api = useMarquee({ side })
  return (
    <Stack>
      <Row>
        {(["start", "end"] as const).map((value) => (
          <Ghost
            key={value}
            aria-pressed={side === value}
            onClick={() => setSide(value)}
          >
            {value}
          </Ghost>
        ))}
      </Row>
      <Logos key={side} api={api} edges />
      <Log label="side" value={side} />
    </Stack>
  )
}

export function MarqueeVertical() {
  const [side, setSide] = useState<"top" | "bottom">("top")
  const api = useMarquee({ side, spacing: "0.75rem", speed: 30 })
  return (
    <Stack>
      <Row>
        {(["top", "bottom"] as const).map((value) => (
          <Ghost
            key={value}
            aria-pressed={side === value}
            onClick={() => setSide(value)}
          >
            {value}
          </Ghost>
        ))}
      </Row>
      <div key={side} className={styles.Root} {...api.getRootProps()}>
        <div className={styles.Edge} {...api.getEdgeProps({ side: "top" })} />
        <Contents api={api}>
          {testimonials.map((item) => (
            <figure
              key={item.handle}
              className={styles.Card}
              {...api.getItemProps()}
            >
              <figcaption className={styles.Author}>
                <span className={styles.Avatar} aria-hidden="true">
                  {item.name[0]}
                </span>
                <span>
                  <span className={styles.AuthorName}>{item.name}</span>
                  <span className={styles.Handle}>{item.handle}</span>
                </span>
              </figcaption>
              <blockquote className={styles.Quote}>{item.text}</blockquote>
            </figure>
          ))}
        </Contents>
        <div
          className={styles.Edge}
          {...api.getEdgeProps({ side: "bottom" })}
        />
      </div>
      <Log label="side" value={side} />
    </Stack>
  )
}

const speeds = [20, 40, 120]

export function MarqueeSpeed() {
  const [speed, setSpeed] = useState(40)
  const api = useMarquee({ speed })
  return (
    <Stack>
      <Row>
        {speeds.map((value) => (
          <Ghost
            key={value}
            aria-pressed={speed === value}
            onClick={() => setSpeed(value)}
          >
            {value}px/s
          </Ghost>
        ))}
      </Row>
      <Logos api={api} edges />
      <Log label="speed" value={`${speed}px/s`} />
    </Stack>
  )
}

export function MarqueeReverse() {
  const top = useMarquee()
  const bottom = useMarquee({ reverse: true })
  return (
    <Stack>
      <Logos api={top} edges />
      <div className={styles.Root} {...bottom.getRootProps()}>
        <div
          className={styles.Edge}
          {...bottom.getEdgeProps({ side: "start" })}
        />
        <Contents api={bottom}>
          <LogoItems api={bottom} items={[...logos].reverse()} />
        </Contents>
        <div
          className={styles.Edge}
          {...bottom.getEdgeProps({ side: "end" })}
        />
      </div>
      <Log label="reverse" value="false / true" />
    </Stack>
  )
}

export function MarqueePauseOnInteraction() {
  const api = useMarquee({ pauseOnInteraction: true, spacing: "0rem" })
  return (
    <Stack>
      <div className={styles.Ticker}>
        <span className={styles.TickerLabel}>Updates</span>
        <div className={styles.Root} {...api.getRootProps()}>
          <Contents api={api}>
            {headlines.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={styles.Headline}
                {...api.getItemProps()}
              >
                {item.text}
              </a>
            ))}
          </Contents>
        </div>
      </div>
      <Hint>Hover the ticker, or Tab to a headline, to pause it.</Hint>
      <Log label="paused" value={String(api.paused)} />
    </Stack>
  )
}

export function MarqueeControlled() {
  const [playing, setPlaying] = useState(true)
  const api = useMarquee({
    playing,
    onPlayingChange(details) {
      setPlaying(details.playing)
    },
  })
  return (
    <Stack>
      <Logos api={api} edges />
      <Row>
        <Ghost onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </Ghost>
        <Ghost onClick={api.restart}>Restart</Ghost>
      </Row>
      <Log label="playing" value={String(playing)} />
    </Stack>
  )
}

export function MarqueeDelay() {
  const api = useMarquee({ delay: 2 })
  return (
    <Stack>
      <Logos api={api} edges />
      <Row>
        <Ghost onClick={api.restart}>Restart</Ghost>
      </Row>
      <Log label="delay" value="2s" />
    </Stack>
  )
}

export function MarqueeLoopCount() {
  const [loops, setLoops] = useState(0)
  const [done, setDone] = useState(false)
  const api = useMarquee({
    loopCount: 2,
    speed: 120,
    onLoopComplete() {
      setLoops((n) => n + 1)
    },
    onComplete() {
      setDone(true)
    },
  })
  return (
    <Stack>
      <Logos api={api} edges />
      <Row>
        <Ghost
          onClick={() => {
            setLoops(0)
            setDone(false)
            api.restart()
          }}
        >
          Restart
        </Ghost>
      </Row>
      <Logs>
        <Log label="onLoopComplete" value={loops} />
        <Log label="onComplete" value={done ? "called" : "—"} />
      </Logs>
    </Stack>
  )
}

export function MarqueeEdges() {
  const api = useMarquee()
  return <Logos api={api} edges />
}

export const marqueeExamples = {
  MarqueeAutoFill,
  MarqueeSide,
  MarqueeVertical,
  MarqueeSpeed,
  MarqueeReverse,
  MarqueePauseOnInteraction,
  MarqueeControlled,
  MarqueeDelay,
  MarqueeLoopCount,
  MarqueeEdges,
}
