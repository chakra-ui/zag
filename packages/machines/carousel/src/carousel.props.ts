import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { IndicatorProps, ItemProps, CarouselProps } from "./carousel.types"

export const props = createProps<CarouselProps>()([
  "dir",
  "getRootNode",
  "id",
  "ids",
  "loop",
  "page",
  "defaultPage",
  "onPageChange",
  "orientation",
  "count",
  "slidesPerPage",
  "slidesPerMove",
  "spacing",
  "autoPlay",
  "playing",
  "defaultPlaying",
  "allowMouseDrag",
  "inViewThreshold",
  "translations",
  "snapType",
  "autoSize",
  "onDragStatusChange",
  "onPlayingChange",
])
export const splitProps = createSplitProps<Partial<CarouselProps>>(props)

export const indicatorProps = createProps<IndicatorProps>()(["index", "readOnly"])
export const splitIndicatorProps = createSplitProps<IndicatorProps>(indicatorProps)

export const itemProps = createProps<ItemProps>()(["index", "snapAlign"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
