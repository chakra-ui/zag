import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type {
  DateInputProps,
  HiddenInputProps,
  LabelProps,
  SegmentGroupProps,
  SegmentProps,
  SegmentsProps,
} from "./date-input.types"

export const props = createProps<DateInputProps>()([
  "createCalendar",
  "dir",
  "disabled",
  "field",
  "format",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "unavailable",
  "locale",
  "max",
  "min",
  "name",
  "form",
  "onFocusChange",
  "onPlaceholderChange",
  "onValueChange",
  "readOnly",
  "required",
  "selectionMode",
  "timeZone",
  "translations",
  "value",
  "defaultValue",
  "hourCycle",
  "hideTimeZone",
  "granularity",
  "maxGranularity",
  "shouldForceLeadingZeros",
  "allSegments",
  "formatter",
  "placeholderValue",
  "defaultPlaceholderValue",
])

export const splitProps = createSplitProps<Partial<DateInputProps>>(props)

export const segmentProps = createProps<SegmentProps>()(["segment", "index"])
export const splitSegmentProps = createSplitProps<SegmentProps>(segmentProps)

export const segmentGroupProps = createProps<SegmentGroupProps>()(["index"])
export const splitSegmentGroupProps = createSplitProps<SegmentGroupProps>(segmentGroupProps)

export const segmentsProps = createProps<SegmentsProps>()(["index"])
export const splitSegmentsProps = createSplitProps<SegmentsProps>(segmentsProps)

export const labelProps = createProps<LabelProps>()(["index"])
export const splitLabelProps = createSplitProps<LabelProps>(labelProps)

export const hiddenInputProps = createProps<HiddenInputProps>()(["index", "name"])
export const splitHiddenInputProps = createSplitProps<HiddenInputProps>(hiddenInputProps)
