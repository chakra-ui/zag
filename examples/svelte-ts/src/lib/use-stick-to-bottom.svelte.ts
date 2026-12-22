import {
  trackStickToBottom,
  type StickToBottom,
  type StickToBottomDetails,
  type TrackStickToBottomOptions,
} from "@zag-js/dom-query/scroll"

export interface UseStickToBottomOptions extends Omit<TrackStickToBottomOptions, "content" | "onChange"> {}

interface StickToBottomElements {
  /** The element that scrolls */
  scroller: HTMLElement | null | undefined
  /** The element that holds the rows */
  content?: HTMLElement | null | undefined
}

/**
 * Keeps a growing scroller's end in view, and stops while the user scrolls away to read.
 * Options are read once, when the scroller mounts.
 */
export function useStickToBottom(elements: () => StickToBottomElements, options: UseStickToBottomOptions = {}) {
  let details = $state<StickToBottomDetails>({
    following: options.initial ?? true,
    atBottom: options.initial ?? true,
    unseen: false,
  })

  let tracker: StickToBottom | null = null

  $effect(() => {
    const { scroller, content } = elements()
    if (!scroller) return

    const current = trackStickToBottom(scroller, {
      ...options,
      content,
      onChange: (next) => (details = next),
    })
    tracker = current

    return () => {
      current.cleanup()
      tracker = null
    }
  })

  return {
    get following() {
      return details.following
    },
    get atBottom() {
      return details.atBottom
    },
    get unseen() {
      return details.unseen
    },
    /** Scrolls to the end and follows again */
    scrollToBottom: (opts?: { behavior?: ScrollBehavior | undefined }) => tracker?.scrollToBottom(opts),
  }
}
