import { normalizeProps, useMachine, type PropTypes } from "@zag-js/react"
import * as scrollArea from "@zag-js/scroll-area"
import { useEffect, useId, useState } from "react"
import { useStickToBottom } from "../../lib/use-stick-to-bottom"
import styles from "../../styles/machines/scroll-area.module.css"
import { Button, Ghost, Row, Stack } from "./shared"

function useScrollArea(props: Partial<scrollArea.Props> = {}) {
  const service = useMachine(scrollArea.machine, { id: useId(), ...props })
  return scrollArea.connect(service, normalizeProps)
}

function Scrollbar(props: {
  api: scrollArea.Api<PropTypes>
  orientation: "vertical" | "horizontal"
}) {
  const { api, orientation } = props
  return (
    <div
      className={styles.Scrollbar}
      {...api.getScrollbarProps({ orientation })}
    >
      <div className={styles.Thumb} {...api.getThumbProps({ orientation })} />
    </div>
  )
}

const files = [
  "quarterly-revenue-forecast-by-region-and-product-line.xlsx",
  "brand-guidelines.pdf",
  "onboarding-checklist-for-new-engineering-hires-2026.md",
  "invoice-0042.pdf",
  "team-offsite-photos-lisbon-september.zip",
  "roadmap.fig",
  "customer-interview-notes-enterprise-segment-q3.docx",
  "logo-final-final-v3.svg",
  "security-review-findings-and-remediation-plan.pdf",
  "budget.csv",
  "release-notes-draft.md",
  "design-system-tokens-export-light-and-dark-themes.json",
]

export function ScrollAreaOrientation() {
  const api = useScrollArea({ orientation: "vertical" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Viewport} {...api.getViewportProps()}>
        <ul className={styles.Files} {...api.getContentProps()}>
          {files.map((file) => (
            <li key={file}>{file}</li>
          ))}
        </ul>
      </div>
      <Scrollbar api={api} orientation="vertical" />
    </div>
  )
}

const swatches = [
  "#f87171",
  "#fb923c",
  "#fbbf24",
  "#a3e635",
  "#34d399",
  "#22d3ee",
  "#60a5fa",
  "#818cf8",
  "#c084fc",
  "#f472b6",
  "#94a3b8",
  "#78716c",
]

export function ScrollAreaHorizontal() {
  const api = useScrollArea({ orientation: "horizontal" })
  return (
    <div className={styles.Root} data-size="row" {...api.getRootProps()}>
      <div className={styles.Viewport} {...api.getViewportProps()}>
        <div className={styles.Swatches} {...api.getContentProps()}>
          {swatches.map((color) => (
            <div key={color} className={styles.Swatch}>
              <span style={{ background: color }} />
              {color}
            </div>
          ))}
        </div>
      </div>
      <Scrollbar api={api} orientation="horizontal" />
    </div>
  )
}

const columns = ["Version", "Date", "Author", "Status", "Downloads", "Size"]
const releases = Array.from({ length: 16 }, (_, index) => [
  `v2.${16 - index}.0`,
  `2026-${String(12 - (index % 12)).padStart(2, "0")}-0${(index % 9) + 1}`,
  ["Ada", "Grace", "Linus", "Margaret"][index % 4],
  index % 5 === 0 ? "Pre-release" : "Stable",
  `${(index + 3) * 1280}`,
  `${(index % 4) + 2}.${index % 10} MB`,
])

export function ScrollAreaBothAxes() {
  const api = useScrollArea()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Viewport} {...api.getViewportProps()}>
        <table className={styles.Table} {...api.getContentProps()}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {releases.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Scrollbar api={api} orientation="vertical" />
      <Scrollbar api={api} orientation="horizontal" />
      <div className={styles.Corner} {...api.getCornerProps()} />
    </div>
  )
}

const initialMessages = Array.from(
  { length: 14 },
  (_, index) => `Build #${1200 + index} passed in ${40 + index * 3}s`,
)

export function ScrollAreaScrollToEdge() {
  const [messages, setMessages] = useState(initialMessages)
  const api = useScrollArea({
    orientation: "vertical",
    edgeThreshold: { bottom: 40 },
  })
  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <div className={styles.Viewport} {...api.getViewportProps()}>
          <ul className={styles.Log} {...api.getContentProps()}>
            {messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
        <Scrollbar api={api} orientation="vertical" />
        {!api.isAtBottom && (
          <button
            type="button"
            className={styles.Jump}
            onClick={() => api.scrollToEdge({ edge: "bottom" })}
          >
            Jump to latest
          </button>
        )}
      </div>
      <Row>
        <Button
          onClick={() =>
            setMessages((prev) => [
              ...prev,
              `Build #${1200 + prev.length} passed in ${40 + prev.length * 3}s`,
            ])
          }
        >
          Add build
        </Button>
        <Ghost onClick={() => api.scrollToEdge({ edge: "top" })}>
          Back to top
        </Ghost>
      </Row>
    </Stack>
  )
}

const deploySteps = [
  "Cloning acme/storefront at 4f2c9e1",
  "Installing dependencies with pnpm",
  "Resolved 1,284 packages in 3.2s",
  "Running typecheck",
  "Building 42 routes",
  "Compiled client bundle (412 kB)",
  "Compiled server bundle (1.8 MB)",
  "Optimizing 128 images",
  "Generating static pages (36/36)",
  "Uploading build output",
  "Running smoke tests on the preview",
  "Checkout flow passed",
  "Search flow passed",
  "Assigning the preview domain",
  "Deployment ready",
]

const createLine = (index: number) => {
  const time = new Date(Date.UTC(2026, 0, 1, 14, 2, index * 3))
  return {
    id: index,
    time: time.toISOString().slice(11, 19),
    text: deploySteps[index % deploySteps.length],
  }
}

const isRunDone = (count: number) => count % deploySteps.length === 0

export function ScrollAreaStickToBottom() {
  const [lines, setLines] = useState(() =>
    Array.from({ length: 6 }, (_, index) => createLine(index)),
  )
  const [streaming, setStreaming] = useState(true)

  const api = useScrollArea({ orientation: "vertical" })
  const sticky = useStickToBottom<HTMLDivElement, HTMLUListElement>()

  useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      setLines((prev) => [...prev, createLine(prev.length)])
    }, 900)
    return () => clearInterval(timer)
  }, [streaming])

  useEffect(() => {
    if (isRunDone(lines.length)) setStreaming(false)
  }, [lines.length])

  const label = streaming
    ? "Pause"
    : isRunDone(lines.length)
      ? "Deploy again"
      : "Resume"

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <div
          className={styles.Viewport}
          {...api.getViewportProps()}
          ref={sticky.scrollerRef}
        >
          <ul
            className={styles.Log}
            {...api.getContentProps()}
            ref={sticky.contentRef}
          >
            {lines.map((line) => (
              <li key={line.id}>
                <time>{line.time}</time> {line.text}
              </li>
            ))}
          </ul>
        </div>
        <Scrollbar api={api} orientation="vertical" />
        {sticky.unseen && (
          <button
            type="button"
            className={styles.Jump}
            onClick={() => sticky.scrollToBottom({ behavior: "smooth" })}
          >
            Jump to latest
          </button>
        )}
      </div>
      <Row>
        <Button onClick={() => setStreaming((value) => !value)}>{label}</Button>
      </Row>
    </Stack>
  )
}

const paragraphs = [
  "These terms apply to your use of the service, including the website, the apps and any updates to them.",
  "You need an account to use most features. Keep your password private and tell us right away if someone else uses your account.",
  "You own the content you upload. You give us permission to store and show it so the service can work.",
  "We may change these terms. When the change is significant, we will email you at least 30 days before it applies.",
  "You can close your account at any time from the settings page. We delete your content within 30 days.",
  "The service is provided as is. We work to keep it available but cannot promise it will never be interrupted.",
]

export function ScrollAreaProgress() {
  const api = useScrollArea({ orientation: "vertical" })
  const progress = api.hasOverflowY ? api.getScrollProgress().y : 1
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div
        className={styles.Progress}
        style={{ transform: `scaleX(${progress})` }}
      />
      <div className={styles.Viewport} {...api.getViewportProps()}>
        <div className={styles.Prose} {...api.getContentProps()}>
          <strong>Terms of service</strong>
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
      <Scrollbar api={api} orientation="vertical" />
    </div>
  )
}

export function ScrollAreaEdgeFade() {
  const api = useScrollArea({ orientation: "vertical" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Viewport} data-fade="" {...api.getViewportProps()}>
        <div className={styles.Prose} {...api.getContentProps()}>
          <strong>Terms of service</strong>
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
      <Scrollbar api={api} orientation="vertical" />
    </div>
  )
}

export const scrollAreaExamples = {
  ScrollAreaOrientation,
  ScrollAreaHorizontal,
  ScrollAreaBothAxes,
  ScrollAreaScrollToEdge,
  ScrollAreaStickToBottom,
  ScrollAreaProgress,
  ScrollAreaEdgeFade,
}
