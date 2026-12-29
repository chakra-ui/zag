import type { AreaMemory } from "./color-picker.utils"
import type { Color, ColorAxes, ColorChannel, ColorFormat, ColorGamut, ColorType } from "@zag-js/utils/color"
import type { SrgbGamutPath as GamutOverlayData } from "@zag-js/utils/color"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DismissableOptions, LayerSnapshot, PersistentElementOptions } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { Placement, PlacementAlign, PlacementSide, PositioningOptions } from "@zag-js/popper"
import type { CommonProperties, FieldProperty, LocaleProperties, Orientation, PropTypes } from "@zag-js/types"

export type ExtendedColorChannel = ColorChannel | "hex" | "css"

interface EyeDropper {
  // eslint-disable-next-line @typescript-eslint/no-misused-new
  new (): EyeDropper
  open: (options?: { signal?: AbortSignal | undefined }) => Promise<{ sRGBHex: string }>
  [Symbol.toStringTag]: "EyeDropper"
}

declare global {
  interface Window {
    EyeDropper: EyeDropper
  }
}

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the color:
 * - `area-drag`: the pointer was pressed or dragged on the area
 * - `channel-drag`: the pointer was pressed or dragged on a channel slider
 * - `keyboard`: an arrow, Page Up/Down, Home or End key moved a thumb
 * - `channel-input`: a channel input was committed
 * - `item-select`: a swatch was chosen
 * - `eyedropper`: a color was picked with the eyedropper
 * - `format-change`: the format changed and the color was converted
 * - `form-reset`: the parent form was reset
 * - `script`: `setValue`, `setChannelValue` or `setAlpha` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type ValueChangeReason =
  | "area-drag"
  | "channel-drag"
  | "keyboard"
  | "channel-input"
  | "item-select"
  | "eyedropper"
  | "format-change"
  | "form-reset"
  | "script"

export interface ValueChangeDetails {
  value: Color
  valueAsString: string
  reason?: ValueChangeReason | undefined
}

/**
 * What opened or closed the color picker:
 * - `trigger-click`: the trigger was pressed
 * - `item-select`: a swatch was selected
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `script`: `setOpen` was called
 */
export type OpenChangeReason =
  | "trigger-click"
  | "item-select"
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  value: Color
  /**
   * What opened or closed the color picker
   */
  reason?: OpenChangeReason | undefined
}

/**
 * What changed the format:
 * - `format-trigger`: the format trigger was pressed
 * - `format-select`: an option was picked in the format select
 * - `script`: `setFormat` was called
 */
export type FormatChangeReason = "format-trigger" | "format-select" | "script"

export interface FormatChangeDetails {
  format: ColorFormat
  reason?: FormatChangeReason | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

// zag-ignore-export
export interface Platform {
  /** Whether the browser supports the EyeDropper API */
  supportsEyeDropper: boolean
}

export interface AreaThumbLabelDetails {
  /** The translated name of the x channel */
  xLabel: string
  /** The translated name of the y channel */
  yLabel: string
}

export interface IntlTranslations {
  /** The trigger's label, given the current color as text */
  triggerLabel?: ((valueAsString: string) => string) | undefined
  /** A channel's name, used by its slider thumb, input and the area thumb */
  channelLabel?: ((channel: ExtendedColorChannel) => string) | undefined
  /** The area thumb's label, given the names of its two channels */
  areaThumbLabel?: ((details: AreaThumbLabelDetails) => string) | undefined
  /** How assistive technology describes the area thumb's role */
  areaThumbRoleDescription?: string | undefined
  /** The eye dropper trigger's label */
  eyeDropperTriggerLabel?: string | undefined
  /** A swatch trigger's label, given its color as hex */
  swatchTriggerLabel?: ((valueAsString: string) => string) | undefined
  /** The format trigger's label, given the format it switches to */
  formatTriggerLabel?: ((nextFormat: ColorFormat) => string) | undefined
  /** The format select's label */
  formatSelectLabel?: string | undefined
  /** Describes a color in words for the area and slider thumbs, like "dark vibrant blue" */
  colorName?: ((color: Color) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  control?: string | undefined
  trigger?: string | undefined
  label?: string | undefined
  input?: string | undefined
  hiddenInput?: string | undefined
  content?: string | undefined
  area?: string | undefined
  areaGradient?: string | undefined
  positioner?: string | undefined
  formatSelect?: string | undefined
  areaThumb?: string | undefined
  channelInput?: ((id: string) => string) | undefined
  channelSliderTrack?: ((id: ColorChannel) => string) | undefined
  channelSliderThumb?: ((id: ColorChannel) => string) | undefined
}

export interface ColorPickerProps
  extends CommonProperties, FieldProperty, LocaleProperties, DismissableOptions, PersistentElementOptions {
  /**
   * The id of the popup this one belongs to, or `null` to keep it top-level. Omitted, it's inferred from the trigger
   * that opened it. Set it when a portal hides the owner, like a framework passing the enclosing popup's id.
   */
  parentId?: string | null | undefined
  /**
   * The ids of the elements in the color picker. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The colors the value can hold. A color outside it becomes the closest one inside, with the same lightness and hue.
   * `false` allows any color.
   * @default false
   */
  gamut?: ColorGamut | false | undefined
  /**
   * The localized labels of the color picker's parts, for assistive technology
   */
  translations?: IntlTranslations | undefined
  /**
   * The controlled color value of the color picker
   */
  value?: Color | undefined
  /**
   * The initial color value when rendered.
   * Use when you don't need to control the color value of the color picker.
   * @default #000000
   */
  defaultValue?: Color | undefined
  /**
   * Whether the color picker is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the color picker is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the color picker is required
   */
  required?: boolean | undefined
  /**
   * Whether the color picker is invalid
   */
  invalid?: boolean | undefined
  /**
   * Handler that is called when the value changes, as the user drags.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Handler that is called when the user stops dragging.
   */
  onValueChangeEnd?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Handler that is called when the user opens or closes the color picker.
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The name for the form input
   */
  name?: string | undefined
  /**
   * The positioning options for the color picker
   */
  positioning?: PositioningOptions | undefined
  /**
   * The element to focus when the color picker opens. Set or return `false` to leave focus where it is, or return
   * `null` to focus the first tabbable element in the content.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the color picker closes. Set `false` to leave focus where it is, or return `null` to
   * focus the trigger.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * The controlled open state of the color picker
   */
  open?: boolean | undefined
  /**
   * The initial open state of the color picker when rendered.
   * Use when you don't need to control the open state of the color picker.
   */
  defaultOpen?: boolean | undefined
  /**
   * The controlled color format to use
   */
  format?: ColorFormat | undefined
  /**
   * The initial color format when rendered.
   * Use when you don't need to control the color format of the color picker.
   * @default "rgba"
   */
  defaultFormat?: ColorFormat | undefined
  /**
   * Function called when the color format changes
   */
  onFormatChange?: ((details: FormatChangeDetails) => void) | undefined
  /**
   * Whether to close the color picker when a swatch is selected
   * @default false
   */
  closeOnSelect?: boolean | undefined
  /**
   * Whether to render the color picker inline
   */
  inline?: boolean | undefined
  /**
   * Whether the color picker blocks outside pointers and locks scroll while open. Ignored when `inline` is set.
   * @default false
   */
  modal?: boolean | undefined
}

type PropsWithDefault = "defaultFormat" | "defaultValue" | "dir" | "locale" | "modal" | "positioning"

export type ColorPickerSchema = {
  tag: "open" | "closed" | "dragging" | "focused"
  state: "idle" | "focused" | "open" | "open.idle" | "open.dragging"
  props: ColorPickerProps
  defaultPropKey: PropsWithDefault
  computed: {
    disabled: boolean
    rtl: boolean
    interactive: boolean
    valueAsString: string
    areaValue: Color
  }
  context: {
    /**
     * The computed layer stack state used for declarative styles and attributes.
     */
    layer: LayerSnapshot | null
    format: ColorFormat
    value: Color
    activeId: string | null
    activeChannel: Partial<ColorAxes> | null
    activeOrientation: Orientation | null
    areaColor: AreaMemory | null
    areaDragPosition: { x: number; y: number } | null
    sliderDragPercent: number | null
    fieldsetDisabled: boolean
    rendered: { label: boolean }
    currentPlacement: PositioningOptions["placement"] | undefined
    restoreFocus: boolean
    /**
     * The detected platform, read after mount (all false during SSR)
     */
    platform: Platform
  }
  refs: {
    /** Why a change made outside an event happened, for the change callbacks */
    valueReason: ValueChangeReason | undefined
    focusFrame: AnimationFrame
    inputSyncFrame: AnimationFrame
    formatSyncFrame: AnimationFrame
    /** Text typed into a channel input and not committed yet */
    channelDraft: { channel: string; value: string; el: HTMLInputElement } | null
    /** The last color asked for, since a controlled `value` only updates after a render */
    nextValue: Color | null
  }
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type ColorPickerService = Service<ColorPickerSchema>

export type ColorPickerMachine = Machine<ColorPickerSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface ChannelProps {
  channel: ColorChannel
  orientation?: Orientation | undefined
}

export interface ChannelSliderProps extends ChannelProps {
  format?: ColorFormat | undefined
}

export interface ChannelInputProps {
  channel: ExtendedColorChannel
  orientation?: Orientation | undefined
}

export interface AreaProps {
  xChannel?: ColorChannel | undefined
  yChannel?: ColorChannel | undefined
}

/**
 * Same channel overrides as {@link AreaProps}, plus optional DPR for overlay sampling.
 * Pass the **same** object to `getAreaProps`, `getGamutOverlay`, and `getGamutOverlayProps`.
 */
export interface GamutOverlayProps extends AreaProps {
  /**
   * Overrides the window's `devicePixelRatio` for the boundary's resolution
   */
  pixelRatio?: number | undefined
}

export interface SwatchTriggerProps {
  /**
   * The color value
   */
  value: string | Color
  /**
   * The swatch's accessible name. Defaults to `translations.swatchTriggerLabel`
   */
  label?: string | undefined
  /**
   * Whether the swatch trigger is disabled
   */
  disabled?: boolean | undefined
}

export interface SwatchTriggerState {
  value: Color
  valueAsString: string
  checked: boolean
  disabled: boolean
}

export interface RootState {
  /**
   * Whether the color picker is disabled
   */
  disabled: boolean
  /**
   * Whether the color picker is read-only
   */
  readOnly: boolean
  /**
   * Whether the color picker is invalid
   */
  invalid: boolean
}

export interface TriggerState {
  /**
   * Whether the color picker is open
   */
  open: boolean
  /**
   * Whether the trigger is focused
   */
  focused: boolean
  /**
   * Whether the trigger is disabled
   */
  disabled: boolean
  /**
   * Whether the color picker is invalid
   */
  invalid: boolean
  /**
   * Whether the color picker is read-only
   */
  readOnly: boolean
  /**
   * The current placement of the content relative to the trigger
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
}

export interface ContentState {
  /**
   * Whether the color picker is open
   */
  open: boolean
  /**
   * Whether the content is nested within another layered element
   */
  nested: boolean
  /**
   * Whether the content has nested layered elements within it
   */
  hasNested: boolean
  /**
   * The current placement of the content relative to the trigger
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
}

export interface SwatchProps {
  /**
   * The color value
   */
  value: string | Color
  /**
   * Whether to include the alpha channel in the color
   */
  respectAlpha?: boolean | undefined
}

export interface TransparencyGridProps {
  size?: string | undefined
}

export interface ColorPickerApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the color picker is being dragged
   */
  dragging: boolean
  /**
   * Whether the color picker is open
   */
  open: boolean
  /**
   * Whether the color picker is rendered inline
   */
  inline: boolean
  /**
   * The current color value (as a string)
   */
  value: Color
  /**
   * The current color value (as a Color object)
   */
  valueAsString: string
  /**
   * Whether the current color lies inside the sRGB gamut (linear RGB cube).
   * When `false`, wide-gamut CSS strings may still be valid while 8-bit RGB / hex are clamped.
   */
  isInSrgbGamut: boolean
  /**
   * Brings the color inside a gamut by lowering its chroma
   */
  fitToGamut: (gamut?: ColorGamut) => void
  /**
   * Function to set the color value
   */
  setValue: (value: string | Color) => void
  /**
   * Function to set the color value
   */
  getChannelValue: (channel: ColorChannel) => string
  /**
   * Function to get the formatted and localized value of a specific channel.
   * Uses the `locale` prop when `locale` is omitted.
   */
  getChannelValueText: (channel: ColorChannel, locale?: string) => string
  /**
   * Function to set the color value of a specific channel
   */
  setChannelValue: (channel: ColorChannel, value: number) => void
  /**
   * The current color format
   */
  format: ColorFormat
  /**
   * Function to set the color format
   */
  setFormat: (format: ColorFormat) => void
  /**
   * The alpha value of the color
   */
  alpha: number
  /**
   * Function to set the color alpha
   */
  setAlpha: (value: number) => void
  /**
   * Function to open or close the color picker
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["element"]
  getControlProps: () => T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState: () => TriggerState
  getTriggerProps: () => T["button"]
  getPositionerProps: () => T["element"]
  /**
   * Returns the state of the content
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getHiddenInputProps: () => T["input"]
  getValueTextProps: () => T["element"]

  getAreaProps: (props?: AreaProps) => T["element"]
  getAreaBackgroundProps: (props?: AreaProps) => T["element"]
  /**
   * SVG path + label position for the sRGB gamut boundary (oklch/oklab + HSB area only); `null` when not shown.
   * Use the **same** `props` as {@link getAreaProps} / {@link getGamutOverlayProps} (including `pixelRatio`).
   */
  getGamutOverlay: (props?: GamutOverlayProps) => GamutOverlayData | null
  /**
   * Props for an `<svg>` gamut overlay; pair with {@link getGamutOverlay} using the same `props`.
   */
  getGamutOverlayProps: (props?: GamutOverlayProps) => T["svg"]
  getAreaThumbProps: (props?: AreaProps) => T["element"]

  getChannelInputProps: (props: ChannelInputProps) => T["input"]

  getChannelSliderProps: (props: ChannelSliderProps) => T["element"]
  getChannelSliderTrackProps: (props: ChannelSliderProps) => T["element"]
  getChannelSliderThumbProps: (props: ChannelSliderProps) => T["element"]
  getChannelSliderLabelProps: (props: ChannelProps) => T["element"]
  getChannelSliderValueTextProps: (props: ChannelProps) => T["element"]

  getTransparencyGridProps: (props?: TransparencyGridProps) => T["element"]

  getEyeDropperTriggerProps: () => T["button"]

  getSwatchGroupProps: () => T["element"]
  getSwatchTriggerProps: (props: SwatchTriggerProps) => T["button"]
  getSwatchTriggerState: (props: SwatchTriggerProps) => SwatchTriggerState
  getSwatchProps: (props: SwatchProps) => T["element"]
  getSwatchIndicatorProps: (props: SwatchProps) => T["element"]

  getFormatSelectProps: () => T["select"]
  getFormatTriggerProps: () => T["button"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Color, ColorAxes, ColorChannel, ColorFormat, ColorType, PositioningOptions }
export type { GamutOverlayData }
