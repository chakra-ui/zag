import {
  trackStickToBottom,
  type StickToBottom,
  type StickToBottomDetails,
  type TrackStickToBottomOptions,
} from "@zag-js/dom-query/scroll"
import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from "vue"

export interface UseStickToBottomOptions extends Omit<TrackStickToBottomOptions, "content" | "onChange"> {}

/**
 * Keeps a growing scroller's end in view, and stops while the user scrolls away to read.
 * Options are read once, on mount.
 */
export function useStickToBottom(
  scrollerRef: Ref<HTMLElement | null>,
  contentRef?: Ref<HTMLElement | null>,
  options: UseStickToBottomOptions = {},
) {
  const details = ref<StickToBottomDetails>({
    following: options.initial ?? true,
    atBottom: options.initial ?? true,
    unseen: false,
  })

  let tracker: StickToBottom | null = null

  onMounted(() => {
    if (!scrollerRef.value) return
    tracker = trackStickToBottom(scrollerRef.value, {
      ...options,
      content: contentRef?.value,
      onChange: (next) => (details.value = next),
    })
  })

  onBeforeUnmount(() => {
    tracker?.cleanup()
    tracker = null
  })

  return {
    details: readonly(details),
    /** Scrolls to the end and follows again */
    scrollToBottom: (opts?: { behavior?: ScrollBehavior | undefined }) => tracker?.scrollToBottom(opts),
  }
}
