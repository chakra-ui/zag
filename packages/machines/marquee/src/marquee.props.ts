import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { UserDefinedContext } from "./marquee.types"

export const props = createProps<UserDefinedContext>()([
  "autoFill",
  "defaultPlaying",
  "delay",
  "dir",
  "getRootNode",
  "id",
  "ids",
  "loopCount",
  "onComplete",
  "onLoopComplete",
  "onPlayingChange",
  "pauseOnInteraction",
  "playing",
  "reverse",
  "side",
  "spacing",
  "speed",
  "translations",
])
export const splitProps = createSplitProps<Partial<UserDefinedContext>>(props)
