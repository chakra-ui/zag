import {
  trackStickToBottom,
  type StickToBottom,
  type StickToBottomDetails,
  type TrackStickToBottomOptions,
} from "@zag-js/dom-query/scroll"
import type { RefObject } from "preact"
import { useCallback, useEffect, useRef, useState } from "preact/hooks"

export interface UseStickToBottomOptions extends Omit<TrackStickToBottomOptions, "content" | "onChange"> {}

export interface UseStickToBottomReturn<S extends HTMLElement, C extends HTMLElement> extends StickToBottomDetails {
  /** Attach to the element that scrolls */
  scrollerRef: RefObject<S | null>
  /** Attach to the element that holds the rows */
  contentRef: RefObject<C | null>
  /** Scrolls to the end and follows again */
  scrollToBottom: (options?: { behavior?: ScrollBehavior | undefined }) => void
}

/**
 * Keeps a growing scroller's end in view, and stops while the user scrolls away to read.
 * Options are read once, on mount.
 */
export function useStickToBottom<S extends HTMLElement = HTMLDivElement, C extends HTMLElement = HTMLDivElement>(
  options: UseStickToBottomOptions = {},
): UseStickToBottomReturn<S, C> {
  const scrollerRef = useRef<S>(null)
  const contentRef = useRef<C>(null)
  const trackerRef = useRef<StickToBottom | null>(null)
  const optionsRef = useRef(options)

  const [details, setDetails] = useState<StickToBottomDetails>({
    following: options.initial ?? true,
    atBottom: options.initial ?? true,
    unseen: false,
  })

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const tracker = trackStickToBottom(scroller, {
      ...optionsRef.current,
      content: contentRef.current,
      onChange: setDetails,
    })
    trackerRef.current = tracker

    return () => {
      tracker.cleanup()
      trackerRef.current = null
    }
  }, [])

  const scrollToBottom = useCallback((opts?: { behavior?: ScrollBehavior | undefined }) => {
    trackerRef.current?.scrollToBottom(opts)
  }, [])

  return { ...details, scrollerRef, contentRef, scrollToBottom }
}
