"use client"

import * as drawer from "@zag-js/drawer"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { FrameworkSelect } from "components/docs/framework-select"
import { Presence } from "components/docs/presence"
import { examples } from "demos/examples"
import Link from "next/link"
import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUpRight,
  LuCode,
  LuX,
} from "react-icons/lu"
import sheet from "../code-sheet.module.css"
import * as styles from "../examples.css"

export interface GalleryItem {
  id: string
  title: string
  href: string
  /** the docs snippet for this demo, one per framework */
  code?: ReactNode
  /** a link in place of Code and the docs arrow, like a featured demo's "View demos" */
  more?: { href: string; label: string } | undefined
}

export function ExampleGallery(props: {
  items: GalleryItem[]
  /** the landing page's picks, in rows of three */
  featured?: boolean
}) {
  const { items } = props
  const [activeId, setActiveId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const index = items.findIndex((item) => item.id === activeId)
  const active = items[index]

  const service = useMachine(drawer.machine, {
    id: "example-code",
    open,
    swipeDirection: "end",
    // the sheet itself, so no button shows a focus ring on open
    initialFocusEl: false,
    onOpenChange(details) {
      setOpen(details.open)
      if (!details.open) history.replaceState(null, "", location.pathname)
    },
    // back to the Code button that opened it
    finalFocusEl: () =>
      activeId
        ? (document
            .getElementById(activeId)
            ?.querySelector<HTMLElement>("[data-code-trigger]") ?? null)
        : null,
  })
  const api = drawer.connect(service, normalizeProps)

  const show = (id: string) => {
    setActiveId(id)
    setOpen(true)
    history.replaceState(null, "", `#${id}`)
  }

  // a link to `#demo-id` opens that demo's sheet
  useEffect(() => {
    const id = location.hash.slice(1)
    if (items.some((item) => item.id === id && item.code)) show(id)
  }, [])

  const prev = items.slice(0, index).findLast((item) => item.code)
  const next = items.slice(index + 1).find((item) => item.code)

  return (
    <>
      <div className={styles.grid} data-featured={props.featured || undefined}>
        {items.map((item) => (
          <ExampleTile
            key={item.id}
            item={item}
            onShowCode={() => show(item.id)}
          />
        ))}
      </div>

      <Portal>
        <Presence className={sheet.backdrop} {...api.getBackdropProps()} />
        <div className={sheet.positioner} {...api.getPositionerProps()}>
          <Presence className={sheet.content} {...api.getContentProps()}>
            {/* drag it right to close */}
            <div className={sheet.grabber} {...api.getGrabberProps()}>
              <div
                className={sheet.grabberIndicator}
                {...api.getGrabberIndicatorProps()}
              />
            </div>
            {active && (
              <>
                <div className={styles.sheetHeader}>
                  <h2 className={styles.sheetTitle} {...api.getTitleProps()}>
                    {active.title}
                  </h2>
                  <div className={styles.tileActions}>
                    <FrameworkSelect id="example-code-framework" />
                    <button
                      type="button"
                      className={styles.iconAction}
                      aria-label={
                        prev ? `Previous demo: ${prev.title}` : "Previous demo"
                      }
                      disabled={!prev}
                      onClick={() => prev && show(prev.id)}
                    >
                      <LuArrowLeft aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={styles.iconAction}
                      aria-label={
                        next ? `Next demo: ${next.title}` : "Next demo"
                      }
                      disabled={!next}
                      onClick={() => next && show(next.id)}
                    >
                      <LuArrowRight aria-hidden />
                    </button>
                    <a href={active.href} className={styles.tileAction}>
                      Docs
                      <LuArrowUpRight aria-hidden />
                    </a>
                    <button
                      className={styles.iconAction}
                      aria-label="Close"
                      {...api.getCloseTriggerProps()}
                    >
                      <LuX aria-hidden />
                    </button>
                  </div>
                </div>
                <div className={styles.sheetBody}>
                  <div className={styles.sheetStage}>
                    <DemoBoundary key={active.id} id={active.id}>
                      <LiveDemo id={active.id} />
                    </DemoBoundary>
                  </div>
                  <div className={styles.sheetCode}>{active.code}</div>
                </div>
              </>
            )}
          </Presence>
        </div>
      </Portal>
    </>
  )
}

function ExampleTile(props: { item: GalleryItem; onShowCode: () => void }) {
  const { item } = props
  const [stageRef, inView] = useInView<HTMLDivElement>()

  return (
    <article id={item.id} className={styles.tile}>
      <div className={styles.tileBar}>
        <h2 className={styles.tileTitle}>{item.title}</h2>
        <div className={styles.tileActions}>
          {item.code && !item.more && (
            <button
              type="button"
              className={styles.tileAction}
              aria-haspopup="dialog"
              data-code-trigger
              onClick={props.onShowCode}
            >
              <LuCode aria-hidden />
              Code
            </button>
          )}
          {item.more ? (
            <Link href={item.more.href} className={styles.tileAction}>
              {item.more.label}
              <LuArrowRight aria-hidden />
            </Link>
          ) : (
            <a
              href={item.href}
              className={styles.iconAction}
              aria-label={`${item.title} in the docs`}
            >
              <LuArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </div>
      <div ref={stageRef} className={styles.stage}>
        {inView && (
          <DemoBoundary id={item.id}>
            <LiveDemo id={item.id} />
          </DemoBoundary>
        )}
      </div>
    </article>
  )
}

function LiveDemo(props: { id: string }) {
  const Demo = examples[props.id as keyof typeof examples]
  if (!Demo)
    return <span className={styles.placeholder}>Missing demo “{props.id}”</span>
  return <Demo />
}

/** Mounts once the element comes near the viewport, and stays mounted */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setInView(true)
      },
      { rootMargin: "600px 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [inView])

  return [ref, inView] as const
}

/** One broken demo shows an error in its tile, not a broken page */
class DemoBoundary extends Component<
  { id: string; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <span className={styles.placeholder} data-demo-error>
          “{this.props.id}” failed to render: {this.state.error.message}
        </span>
      )
    }
    return this.props.children
  }
}
