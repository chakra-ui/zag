import {
  trackStickToBottom,
  type StickToBottom,
  type StickToBottomDetails,
  type TrackStickToBottomOptions,
} from "@zag-js/dom-query/scroll"
import { createSignal, onSettled } from "solid-js"

export interface UseStickToBottomOptions extends Omit<TrackStickToBottomOptions, "content" | "onChange"> {}

/**
 * Keeps a growing scroller's end in view, and stops while the user scrolls away to read.
 * Options are read once, on mount.
 */
export function useStickToBottom(options: UseStickToBottomOptions = {}) {
  const [details, setDetails] = createSignal<StickToBottomDetails>({
    following: options.initial ?? true,
    atBottom: options.initial ?? true,
    unseen: false,
  })

  let scroller: HTMLElement | undefined
  let content: HTMLElement | undefined
  let tracker: StickToBottom | null = null

  onSettled(() => {
    if (!scroller) return
    tracker = trackStickToBottom(scroller, { ...options, content, onChange: setDetails })
    return () => {
      tracker?.cleanup()
      tracker = null
    }
  })

  return {
    details,
    /** Attach to the element that scrolls */
    scrollerRef: (el: HTMLElement) => {
      scroller = el
    },
    /** Attach to the element that holds the rows */
    contentRef: (el: HTMLElement) => {
      content = el
    },
    /** Scrolls to the end and follows again */
    scrollToBottom: (opts?: { behavior?: ScrollBehavior | undefined }) => tracker?.scrollToBottom(opts),
  }
}
