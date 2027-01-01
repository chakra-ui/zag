import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type {
  HiddenInputProps,
  InputProps,
  PresetTriggerProps,
  TableCellProps,
  TableProps,
  DatePickerProps,
  ViewProps,
} from "./date-picker.types"

export const props = createProps<DatePickerProps>()([
  "closeOnSelect",
  "createCalendar",
  "dir",
  "disabled",
  "field",
  "fixedWeeks",
  "focusedValue",
  "format",
  "parse",
  "placeholder",
  "getRootNode",
  "id",
  "ids",
  "inline",
  "invalid",
  "unavailable",
  "allowUnavailableInRange",
  "locale",
  "max",
  "maxSelectedDates",
  "min",
  "modal",
  "name",
  "numOfMonths",
  "onFocusChange",
  "onOpenChange",
  "onValueChange",
  "onValueInvalid",
  "onViewChange",
  "onVisibleRangeChange",
  "open",
  "openOnClick",
  "parentId",
  "persistentElements",
  "defaultOpen",
  "positioning",
  "initialFocusEl",
  "finalFocusEl",
  "readOnly",
  "required",
  "selectionMode",
  "showWeekNumbers",
  "startOfWeek",
  "timeZone",
  "translations",
  "value",
  "defaultView",
  "defaultValue",
  "view",
  "defaultFocusedValue",
  "allowOutsideDaySelection",
  "minView",
  "maxView",
])
export const splitProps = createSplitProps<Partial<DatePickerProps>>(props)

export const inputProps = createProps<InputProps>()(["index", "fixOnBlur"])
export const splitInputProps = createSplitProps<InputProps>(inputProps)

export const hiddenInputProps = createProps<HiddenInputProps>()(["index", "name"])
export const splitHiddenInputProps = createSplitProps<HiddenInputProps>(hiddenInputProps)

export const presetTriggerProps = createProps<PresetTriggerProps>()(["value"])
export const splitPresetTriggerProps = createSplitProps<PresetTriggerProps>(presetTriggerProps)

export const tableProps = createProps<TableProps>()(["columns", "id", "view"])
export const splitTableProps = createSplitProps<TableProps>(tableProps)

export const tableCellProps = createProps<TableCellProps>()(["disabled", "value", "columns"])
export const splitTableCellProps = createSplitProps<TableCellProps>(tableCellProps)

export const viewProps = createProps<ViewProps>()(["view"])
export const splitViewProps = createSplitProps<ViewProps>(viewProps)
