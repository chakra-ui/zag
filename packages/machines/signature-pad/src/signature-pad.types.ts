import type { EventObject, Machine, Service } from "@zag-js/core"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { StrokeOptions } from "./get-stroke"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface Point {
  x: number
  y: number
  pressure?: number | undefined
}

export interface DrawDetails {
  /**
   * The committed paths of the signature pad.
   */
  paths: string[]
  /**
   * The path currently being drawn, if any.
   */
  currentPath: string | null
}

export interface DrawingOptions extends StrokeOptions {
  /**
   * The color of the stroke.
   * Note: Must be a valid CSS color string, not a css variable.
   */
  fill?: string | undefined
}

export type DataUrlType = "image/png" | "image/jpeg" | "image/svg+xml"

export interface DrawEndDetails {
  paths: string[]
  getDataUrl: (type: DataUrlType, quality?: number) => Promise<string>
}

export interface DataUrlOptions {
  type: DataUrlType
  quality?: number | undefined
}

export interface ElementIds {
  root?: string | undefined
  control?: string | undefined
  hiddenInput?: string | undefined
  label?: string | undefined
}

export interface IntlTranslations {
  clearTrigger?: string | undefined
  control?: string | undefined
}

export type { StrokeOptions }

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface SignaturePadProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The ids of the signature pad elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The translations of the signature pad. Useful for internationalization.
   */
  translations?: IntlTranslations | undefined
  /**
   * Callback when the signature pad is drawing or the committed paths change.
   * `paths` contains only committed strokes; use `currentPath` for the in-progress stroke.
   */
  onDraw?: ((details: DrawDetails) => void) | undefined
  /**
   * Callback when the signature pad is done drawing.
   */
  onDrawEnd?: ((details: DrawEndDetails) => void) | undefined
  /**
   * The drawing options.
   * @default '{ size: 2, simulatePressure: true }'
   */
  drawing?: DrawingOptions | undefined
  /**
   * Whether the signature pad is disabled.
   */
  disabled?: boolean | undefined
  /**
   * Whether the signature pad is required.
   */
  required?: boolean | undefined
  /**
   * Whether the signature pad is invalid.
   */
  invalid?: boolean | undefined
  /**
   * Whether the signature pad is read-only.
   */
  readOnly?: boolean | undefined
  /**
   * The name of the signature pad. Useful for form submission.
   */
  name?: string | undefined
  /**
   * The default paths of the signature pad.
   * Use when you don't need to control the paths of the signature pad.
   */
  defaultPaths?: string[] | undefined
  /**
   * The controlled paths of the signature pad.
   */
  paths?: string[] | undefined
}

type PropsWithDefault = "drawing"

interface PrivateContext {
  /**
   * The layers of the signature pad. A layer is a snapshot of a single stroke interaction.
   */
  paths: string[]
  /**
   * The current layer points.
   */
  currentPoints: Point[]
  /**
   * The current stroke path
   */
  currentPath: string | null
}

type ComputedContext = Readonly<{
  isInteractive: boolean
  isEmpty: boolean
}>

export interface SignaturePadSchema {
  state: "idle" | "drawing"
  props: SignaturePadProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  action: string
  event: EventObject
  effect: string
  guard: string
}

export type SignaturePadService = Service<SignaturePadSchema>

export type SignaturePadMachine = Machine<SignaturePadSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface SegmentPathProps {
  path: string
}

export interface HiddenInputProps {
  value: string
}

export interface RootState {
  /**
   * Whether the signature pad is disabled
   */
  disabled: boolean
  /**
   * Whether the signature pad is read-only
   */
  readOnly: boolean
  /**
   * Whether the signature pad is required
   */
  required: boolean
  /**
   * Whether the signature pad is invalid
   */
  invalid: boolean
  /**
   * Whether the user is currently drawing
   */
  drawing: boolean
  /**
   * Whether the signature pad is empty
   */
  empty: boolean
}

export interface SignaturePadApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the signature pad is empty.
   */
  empty: boolean
  /**
   * Whether the user is currently drawing.
   */
  drawing: boolean
  /**
   * The current path being drawn.
   */
  currentPath: string | null
  /**
   * The paths of the signature pad.
   */
  paths: string[]
  /**
   * Returns the data URL of the signature pad.
   */
  getDataUrl: (type: DataUrlType, quality?: number) => Promise<string>
  /**
   * Clears the signature pad.
   */
  clear: VoidFunction

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getLabelProps: () => T["element"]
  getRootProps: () => T["element"]
  getControlProps: () => T["element"]
  getSegmentProps: () => T["svg"]
  getSegmentPathProps: (props: SegmentPathProps) => T["path"]
  getHiddenInputProps: (props: HiddenInputProps) => T["input"]
  getGuideProps: () => T["element"]
  getClearTriggerProps: () => T["element"]
}
