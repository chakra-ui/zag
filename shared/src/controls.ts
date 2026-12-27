import { defineControls } from "./define-controls"
import * as dateInput from "@zag-js/date-input"

export const schedulerControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  disabled: { type: "boolean", defaultValue: false },
  showCurrentTime: { type: "boolean", defaultValue: true },
  dayStartHour: { type: "number", defaultValue: 7 },
  dayEndHour: { type: "number", defaultValue: 20 },
  slotInterval: { type: "number", defaultValue: 30 },
})

export const accordionControls = defineControls({
  collapsible: { type: "boolean", defaultValue: true },
  multiple: { type: "boolean", defaultValue: false },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "vertical" },
})

export const cascadeSelectControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: false },
  virtualFocus: { type: "boolean", defaultValue: true },
  multiple: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  closeOnSelect: { type: "boolean", defaultValue: true },
  modal: { type: "boolean", defaultValue: false },
  allowParentSelection: { type: "boolean", defaultValue: false },
  highlightTrigger: {
    type: "select",
    options: ["click", "hover"] as const,
    defaultValue: "click",
  },
})

export const checkboxControls = defineControls({
  name: { type: "string", defaultValue: "checkbox" },
  disabled: { type: "boolean", defaultValue: false },
  value: { type: "string", defaultValue: "on" },
  readOnly: { type: "boolean", defaultValue: false },
})

export const collapsibleControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const switchControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
})

export const comboboxControls = defineControls({
  autoHighlight: { type: "boolean", defaultValue: true },
  selectionBehavior: {
    type: "select",
    defaultValue: "replace",
    options: ["replace", "clear", "preserve"] as const,
  },
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  required: { type: "boolean", defaultValue: false },
  multiple: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
  highlightOnHover: { type: "boolean", defaultValue: true },
  openOnClick: { type: "boolean", defaultValue: false },
  allowCustomValue: { type: "boolean", defaultValue: false },
  modal: { type: "boolean", defaultValue: false },
})

export const autocompleteControls = defineControls({
  mode: { type: "select", options: ["list", "both", "inline", "none"] as const, defaultValue: "list" },
  autoHighlight: { type: "boolean", defaultValue: false },
  openOnClick: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
  highlightOnHover: { type: "boolean", defaultValue: true },
  submitOnSelect: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  required: { type: "boolean", defaultValue: false },
})

export const editableControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  activationMode: {
    type: "select",
    options: ["click", "dblclick", "manual"] as const,
    defaultValue: "click",
  },
})

export const menuControls = defineControls({
  closeOnSelect: { type: "boolean", defaultValue: true },
  loopFocus: { type: "boolean", defaultValue: false },
  highlightOnHover: { type: "boolean", defaultValue: true },
  modal: { type: "boolean", defaultValue: false },
  dismissable: { type: "boolean", defaultValue: true },
  virtualFocus: { type: "boolean", defaultValue: true },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const hoverCardControls = defineControls({
  openDelay: { type: "number", defaultValue: 700 },
  closeDelay: { type: "number", defaultValue: 300 },
})

export const numberFlowControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  spinMode: {
    type: "select",
    options: ["auto", "shorter", "increasing", "decreasing", "continuous"] as const,
    defaultValue: "auto",
  },
  "aria-live": { type: "select", options: ["off", "polite", "assertive"] as const, defaultValue: "off" },
  spinTiming: {
    type: "string",
    label: "spinTiming.stagger",
    defaultValue: "25ms",
    transformValue: (stagger) => ({ stagger }),
  },
})

export const tooltipControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  closeOnClick: { type: "boolean", defaultValue: true },
})

export const numberInputControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  allowOutOfRange: { type: "boolean", defaultValue: false },
  allowMouseWheel: { type: "boolean", defaultValue: false },
  spinOnPress: { type: "boolean", defaultValue: true },
  focusInputOnChange: { type: "boolean", defaultValue: true },
  snapOnStep: { type: "boolean", defaultValue: false },
  step: { type: "number", defaultValue: 1 },
  largeStep: { type: "number" },
  smallStep: { type: "number" },
  scrubberPixelSensitivity: { type: "number", defaultValue: 2 },
  scrubberDirection: {
    type: "select",
    options: ["horizontal", "vertical"] as const,
    defaultValue: "horizontal",
  },
  min: { type: "number", defaultValue: 0 },
  max: { type: "number", defaultValue: 100 },
  locale: {
    type: "select",
    options: ["en-US", "en-GB", "fr-FR", "de-DE", "ja-JP", "mk-MK", "zh-CN"] as const,
  },
  "formatOptions.maximumFractionDigits": { type: "number" },
  "formatOptions.minimumFractionDigits": { type: "number" },
  "formatOptions.style": {
    type: "select",
    options: ["decimal", "currency", "percent"] as const,
  },
  "formatOptions.currency": {
    type: "select",
    defaultValue: "USD",
    options: ["USD", "EUR", "JPY", "GBP", "MXN", "CNY"] as const,
  },
})

export const pinInputControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  mask: { type: "boolean", defaultValue: false },
  otp: { type: "boolean", defaultValue: false },
  required: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
  validationType: {
    type: "select",
    options: ["numeric", "alphanumeric", "alphabetic"] as const,
    defaultValue: "numeric",
  },
})

export const popoverControls = defineControls({
  modal: { type: "boolean", defaultValue: false },
  initialFocusEl: {
    type: "boolean",
    label: "Auto focus",
    defaultValue: true,
    transformValue: (value) => (value ? undefined : false),
  },
  closeOnEsc: { type: "boolean", defaultValue: true },
})

export const radioControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  orientation: { type: "select", options: ["vertical", "horizontal"] as const, defaultValue: "vertical" },
})

// Segmented controls are always horizontal, so no orientation option
export const segmentControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  previewOnHover: { type: "boolean", defaultValue: false },
})

export const sliderControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "horizontal" },
  thumbAlignment: { type: "select", options: ["contain", "center"] as const, defaultValue: "contain" },
  thumbCollisionBehavior: { type: "select", options: ["none", "push", "swap"] as const, defaultValue: "none" },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  origin: { type: "select", options: ["center", "start", "end"] as const, defaultValue: "start" },
  min: { type: "number", defaultValue: 0 },
  max: { type: "number", defaultValue: 100 },
  step: { type: "number", defaultValue: 1 },
  largeStep: { type: "number" },
})

export const tabsControls = defineControls({
  activationMode: { type: "select", options: ["manual", "automatic"] as const, defaultValue: "automatic" },
  deselectable: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
  previewOnHover: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  orientation: { type: "select", options: ["vertical", "horizontal"] as const, defaultValue: "horizontal" },
})

export const paginationControls = defineControls({
  pageSize: { type: "number", defaultValue: 10 },
  siblingCount: { type: "number", defaultValue: 1 },
  boundaryCount: { type: "number", defaultValue: 1 },
})

export const tagsInputControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  addOnPaste: { type: "boolean", defaultValue: false },
  allowDuplicates: { type: "boolean", defaultValue: false },
  blurBehavior: { type: "select", options: ["add", "clear"] as const, defaultValue: "---" },
  max: { type: "number", defaultValue: 6 },
  allowOverflow: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const ratingControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  step: { type: "number", defaultValue: 0.5 },
  max: { type: "number", defaultValue: 5 },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const splitterControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  orientation: { type: "select", options: ["vertical", "horizontal"] as const, defaultValue: "horizontal" },
})

export const toastControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const selectControls = defineControls({
  multiple: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
  required: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
  highlightOnHover: { type: "boolean", defaultValue: true },
  readOnly: { type: "boolean", defaultValue: false },
  deselectable: { type: "boolean", defaultValue: false },
  closeOnSelect: { type: "boolean", defaultValue: true },
  modal: { type: "boolean", defaultValue: false },
  virtualFocus: { type: "boolean", defaultValue: true },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const listboxControls = defineControls({
  selectionMode: {
    type: "select",
    options: ["none", "single", "multiple", "extended"] as const,
    defaultValue: "single",
  },
  deselectable: { type: "boolean", defaultValue: true },
  disabled: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: false },
  highlightOnHover: { type: "boolean", defaultValue: true },
  virtualFocus: { type: "boolean", defaultValue: true },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const gridListControls = defineControls({
  selectionMode: {
    type: "select",
    options: ["none", "single", "multiple", "extended"] as const,
    defaultValue: "multiple",
  },
  disallowSelectAll: { type: "boolean", defaultValue: false },
  deselectable: { type: "boolean", defaultValue: true },
  disabled: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: false },
  typeahead: { type: "boolean", defaultValue: true },
})

export const datePickerControls = defineControls({
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  startOfWeek: { type: "number", defaultValue: 0 },
  fixedWeeks: { type: "boolean", defaultValue: false },
  openOnClick: { type: "boolean", defaultValue: false },
  modal: { type: "boolean", defaultValue: false },
  locale: {
    type: "select",
    options: ["en-US", "en-GB", "fr-FR", "de-DE", "cs-CZ", "ja-JP", "mk-MK", "zh-CN"] as const,
    defaultValue: "en-US",
  },
})

export const datePickerRangeUnavailableControls = defineControls({
  allowUnavailableInRange: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
})

export const dateInputControls = defineControls({
  readOnly: { type: "boolean", defaultValue: false },
  disabled: { type: "boolean", defaultValue: false },
  shouldForceLeadingZeros: { type: "boolean", defaultValue: false },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  locale: {
    type: "select",
    options: ["en-US", "en-GB", "fr-FR", "de-DE", "cs-CZ", "ja-JP", "mk-MK", "zh-CN"] as const,
    defaultValue: "en-US",
  },
  granularity: {
    type: "select",
    options: ["day", "hour", "minute", "second"] as const,
    defaultValue: "day",
  },
  hourCycle: {
    type: "select",
    options: ["12", "24"] as const,
    defaultValue: "",
    transformValue: (value) => (value === "" ? undefined : (Number(value) as 12 | 24)),
  },
  placeholderValue: {
    type: "date",
    defaultValue: "",
    transformValue: (value) => value !== "" && dateInput.parse(value),
  },
})

export const transitionControls = defineControls({
  duration: { type: "number", defaultValue: 200 },
  easing: {
    type: "select",
    options: ["linear", "ease", "ease-in", "ease-out", "ease-in-out"] as const,
    defaultValue: "ease",
  },
})

export const carouselControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "horizontal" },
  slidesPerPage: { type: "number", defaultValue: 2 },
  slidesPerMove: {
    type: "select",
    options: ["auto", "1", "2"] as const,
    defaultValue: "auto",
    transformValue(value) {
      return value === "auto" ? "auto" : Number(value)
    },
  },
  loop: { type: "boolean", defaultValue: false },
})

export const colorPickerControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  format: {
    type: "select",
    options: ["hsba", "hsla", "rgba", "oklab", "oklch"] as const,
    defaultValue: "hsla",
  },
  gamut: {
    type: "select",
    options: ["none", "srgb", "p3"] as const,
    defaultValue: "none",
    transformValue: (value) => (value === "none" ? false : value),
  },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  modal: { type: "boolean", defaultValue: false },
})

export const fileUploadControls = defineControls({
  accept: { type: "string", defaultValue: "" },
  multiple: { type: "boolean", defaultValue: false },
  maxFiles: { type: "number", defaultValue: 3 },
  minFileSize: { type: "number", defaultValue: 0 },
  maxFileSize: { type: "number", defaultValue: 5_000_000 },
  directory: { type: "boolean", defaultValue: false },
  pageDropBehavior: {
    type: "select",
    options: ["prevent", "accept", "allow"] as const,
    defaultValue: "prevent",
  },
  capture: {
    type: "select",
    options: ["none", "user", "environment"] as const,
    defaultValue: "none",
    transformValue: (value: string) => (value === "none" ? undefined : value),
  },
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  dropzone: { type: "boolean", defaultValue: true },
})

export const toggleGroupControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  disabled: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
  multiple: { type: "boolean", defaultValue: false },
  deselectable: { type: "boolean", defaultValue: true },
  rovingFocus: { type: "boolean", defaultValue: true },
})

export const toolbarControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "horizontal" },
  disabled: { type: "boolean", defaultValue: false },
  loopFocus: { type: "boolean", defaultValue: true },
})

export const progressControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const meterControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "horizontal" },
})

export const treeviewControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  selectionMode: { type: "select", options: ["single", "multiple"] as const, defaultValue: "single" },
  openOnClick: { type: "boolean", defaultValue: true },
  typeahead: { type: "boolean", defaultValue: true },
})

export const clipboardControls = defineControls({
  timeout: { type: "number", defaultValue: 3000 },
})

export const tourControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  keyboardNavigation: { type: "boolean", defaultValue: true },
  dismissable: { type: "boolean", defaultValue: true },
  preventInteraction: { type: "boolean", defaultValue: true },
})

export const floatingPanelControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  disabled: { type: "boolean", defaultValue: false },
  resizable: { type: "boolean", defaultValue: true },
  draggable: { type: "boolean", defaultValue: true },
  lockAspectRatio: { type: "boolean", defaultValue: false },
  closeOnEscape: { type: "boolean", defaultValue: true },
  persistRect: { type: "boolean", defaultValue: false },
  gridSize: { type: "number", defaultValue: 1 },
})

export const signaturePadControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  required: { type: "boolean", defaultValue: false },
  "drawing.size": { type: "number", defaultValue: 2 },
  "drawing.simulatePressure": { type: "boolean", defaultValue: true },
})

export const qrCodeControls = defineControls({
  value: { type: "string", defaultValue: "https://chakra-ui.com/" },
  "encoding.ecc": { type: "select", options: ["L", "M", "Q", "H"] as const, defaultValue: "H" },
  "encoding.boostEcc": { type: "boolean", defaultValue: false },
  "shape.pattern": { type: "select", options: ["square", "rounded", "circle"] as const, defaultValue: "square" },
  "shape.finder": { type: "select", options: ["square", "rounded", "circle"] as const, defaultValue: "square" },
  "shape.finderDot": { type: "select", options: ["square", "rounded", "circle"] as const, defaultValue: "square" },
  excavate: { type: "boolean", defaultValue: false },
})

export const stepsControls = defineControls({
  linear: { type: "boolean", defaultValue: false },
  orientation: { type: "select", options: ["horizontal", "vertical"] as const, defaultValue: "horizontal" },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const tocControls = defineControls({
  autoScroll: { type: "boolean", defaultValue: true },
  multiple: { type: "boolean", defaultValue: false },
  rootMargin: {
    type: "select",
    options: ["-20px 0% -40% 0%", "0px", "0px 0px -80% 0px", "-50% 0px -50% 0px"] as const,
    defaultValue: "-20px 0% -40% 0%",
  },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const angleSliderControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  invalid: { type: "boolean", defaultValue: false },
  step: { type: "number", defaultValue: 1 },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const navigationMenuControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  openDelay: { type: "number", defaultValue: 50 },
  closeDelay: { type: "number", defaultValue: 50 },
})

export const passwordInputControls = defineControls({
  disabled: { type: "boolean", defaultValue: false },
  readOnly: { type: "boolean", defaultValue: false },
  ignorePasswordManagers: { type: "boolean", defaultValue: false },
})

export const drawerControls = defineControls({
  swipeVelocityThreshold: { type: "number", defaultValue: 500 },
  closeThreshold: { type: "number", defaultValue: 0.5 },
  preventDragOnScroll: { type: "boolean", defaultValue: true },
  swipeDirection: { type: "select", options: ["down", "up", "start", "end"] as const, defaultValue: "down" },
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  snapToSequentialPoints: { type: "boolean", defaultValue: false },
})

export const scrollAreaControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
})

export const imageCropperControls = defineControls({
  dir: { type: "select", options: ["ltr", "rtl"] as const, defaultValue: "ltr" },
  aspectRatio: { type: "number" },
  minWidth: { type: "number", defaultValue: 40 },
  minHeight: { type: "number", defaultValue: 40 },
  maxWidth: { type: "number" },
  maxHeight: { type: "number" },
  zoomStep: { type: "number", defaultValue: 0.1 },
  minZoom: { type: "number", defaultValue: 1 },
  maxZoom: { type: "number", defaultValue: 5 },
})

export const marqueeControls = defineControls({
  side: { type: "select", options: ["start", "end", "top", "bottom"] as const, defaultValue: "start" },
  speed: { type: "number", defaultValue: 50 },
  pauseOnInteraction: { type: "boolean", defaultValue: false },
  reverse: { type: "boolean", defaultValue: false },
})
