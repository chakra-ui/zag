import type { EventObject, Machine, Service } from "@zag-js/core"
import type { FileError, FileMimeType } from "@zag-js/utils/file"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { CommonProperties, FieldProperty, LocaleProperties, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface FileRejection {
  file: File
  errors: FileError[]
}

/**
 * What changed the files
 * - `picker`: files were chosen in the file picker
 * - `drop`: files were dropped on the dropzone
 * - `paste`: files were pasted with `setClipboardFiles`
 * - `remove-trigger`: an item's remove trigger was pressed
 * - `clear-trigger`: the clear trigger was pressed
 * - `form-reset`: the form was reset, which restores `defaultAcceptedFiles`
 * - `script`: `setFiles`, `addFiles`, `removeFile`, `clearFiles` or `clearRejectedFiles` was called
 */
export type FileChangeReason =
  | "picker"
  | "drop"
  | "paste"
  | "remove-trigger"
  | "clear-trigger"
  | "form-reset"
  | "script"

export type PageDropBehavior = "prevent" | "accept" | "allow"

export interface TransformFilesDetails {
  signal: AbortSignal
}

export interface TransformState {
  status: "idle" | "pending" | "error"
  error: unknown
}

export interface FileChangeDetails {
  acceptedFiles: File[]
  rejectedFiles: FileRejection[]
  /**
   * What changed the files
   */
  reason: FileChangeReason
}

export interface FileValidateDetails {
  acceptedFiles: File[]
  rejectedFiles: FileRejection[]
}

export interface FileAcceptDetails {
  /**
   * The files just added to `acceptedFiles`
   */
  files: File[]
  reason: FileChangeReason
}

export interface FileRejectDetails {
  /**
   * The files just rejected
   */
  files: FileRejection[]
  reason: FileChangeReason
}

export interface FileRemoveDetails {
  /**
   * The files just removed from `acceptedFiles`
   */
  files: File[]
  reason: FileChangeReason
}

export type { FileError }

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  hiddenInput?: string | undefined
  label?: string | undefined
}

export interface IntlTranslations {
  dropzone?: string | undefined
  itemPreview?: ((file: File) => string) | undefined
  removeFile?: ((file: File) => string) | undefined
  filesAdded?: ((files: File[]) => string) | undefined
  filesRejected?: ((rejections: FileRejection[]) => string) | undefined
  fileRemoved?: ((file: File) => string) | undefined
}

export interface FileUploadProps extends LocaleProperties, CommonProperties, FieldProperty {
  /**
   * The name of the underlying file input
   */
  name?: string | undefined
  /**
   * The id of the form the file input belongs to, when it isn't inside it
   */
  form?: string | undefined
  /**
   * The ids of the elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The localized messages to use.
   */
  translations?: IntlTranslations | undefined
  /**
   * The accept file types
   */
  accept?: Record<string, string[]> | FileMimeType | FileMimeType[] | undefined
  /**
   * Whether the file input is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the file input is required
   */
  required?: boolean | undefined
  /**
   * Whether to allow drag and drop in the dropzone element
   * @default true
   */
  allowDrop?: boolean | undefined
  /**
   * The maximum file size in bytes
   *
   * @default Infinity
   */
  maxFileSize?: number | undefined
  /**
   * The minimum file size in bytes
   *
   * @default 0
   */
  minFileSize?: number | undefined
  /**
   * Whether more than one file can be chosen
   * @default false
   */
  multiple?: boolean | undefined
  /**
   * The most files the list can hold, when `multiple` is set
   * @default Infinity
   */
  maxFiles?: number | undefined
  /**
   * Function to validate a file
   */
  validate?: ((file: File, details: FileValidateDetails) => FileError[] | null) | undefined
  /**
   * The default accepted files when rendered.
   * Use when you don't need to control the accepted files of the input.
   */
  defaultAcceptedFiles?: File[] | undefined
  /**
   * The controlled accepted files
   */
  acceptedFiles?: File[] | undefined
  /**
   * Function called with the new accepted and rejected files when either changes
   */
  onFileChange?: ((details: FileChangeDetails) => void) | undefined
  /**
   * Function called with the files just accepted
   */
  onFileAccept?: ((details: FileAcceptDetails) => void) | undefined
  /**
   * Function called with the files just rejected
   */
  onFileReject?: ((details: FileRejectDetails) => void) | undefined
  /**
   * Function called with the files just removed from the accepted files
   */
  onFileRemove?: ((details: FileRemoveDetails) => void) | undefined
  /**
   * The default camera to use when capturing media
   */
  capture?: "user" | "environment" | undefined
  /**
   * Whether to accept directories, only works in webkit browsers
   */
  directory?: boolean | undefined
  /**
   * What happens to files dropped on the page outside the dropzone:
   * - `prevent`: they're ignored, so the browser doesn't open them
   * - `accept`: they're added, so the whole page works as a dropzone; the dropzone only shows the drag
   * - `allow`: they're left to the browser
   *
   * Drops on file inputs, editable fields, other dropzones, or ones another handler took are left alone.
   * @default "prevent"
   */
  pageDropBehavior?: PageDropBehavior | undefined
  /**
   * Whether the file input is invalid
   */
  invalid?: boolean | undefined
  /**
   * Whether the file input is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Function to transform the accepted files before they're added.
   * `signal` aborts when the transform is superseded, cleared or unmounted.
   */
  transformFiles?: ((files: File[], details: TransformFilesDetails) => Promise<File[]>) | undefined
}

type PropsWithDefault = "multiple" | "pageDropBehavior" | "allowDrop"

interface Context {
  /**
   * The rejected files
   */
  rejectedFiles: FileRejection[]
  /**
   * The current value of the file input
   */
  acceptedFiles: File[]
  /**
   * Where `transformFiles` is: running, failed, or done
   */
  transformState: TransformState
  /**
   * Whether the files being dragged look acceptable, from their types and count
   */
  dragStatus: "accept" | "reject" | null
  /**
   * Whether a fieldset around the file upload is disabled
   */
  fieldsetDisabled: boolean
}

type Computed = {
  /**
   * Whether the file upload is disabled: `disabled`, or a disabled fieldset
   */
  disabled: boolean
  /**
   * The accept attribute as a string
   */
  acceptAttr: string | undefined
  /**
   * Whether more than one file can be chosen: `multiple`, or `directory`
   */
  multiple: boolean
  /**
   * The most files the list can hold: `maxFiles`, or 1 without `multiple`
   */
  maxFiles: number
}

export interface FileUploadSchema {
  state: "idle" | "focused" | "dragging"
  props: FileUploadProps
  defaultPropKey: PropsWithDefault
  context: Context
  computed: Computed
  refs: {
    liveRegion: LiveRegion | null
    focusFrame: AnimationFrame
    pickerFrame: AnimationFrame
    resetFrame: AnimationFrame
    transformController: AbortController | null
    /** Set while the machine dispatches its own `input` and `change` on the hidden input */
    dispatchingChange: boolean
  }
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type FileUploadService = Service<FileUploadSchema>

export type FileUploadMachine = Machine<FileUploadSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export type ItemType = "accepted" | "rejected"

export interface ItemTypeProps {
  type?: ItemType | undefined
}

export interface ItemProps extends ItemTypeProps {
  file: File
}

export interface ItemPreviewImageProps extends ItemProps {
  url: string
}

export interface ItemGroupProps extends ItemTypeProps {}

export interface RootState {
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * Whether the file input is in read-only mode
   */
  readOnly: boolean
  /**
   * Whether the user is dragging something over the root element
   */
  dragging: boolean
  /**
   * Whether the dragged files look acceptable, from their types and count
   */
  dragAccept: boolean
  /**
   * Whether a dragged file has a type `accept` rules out, or there are too many
   */
  dragReject: boolean
  /**
   * Whether the file input is invalid
   */
  invalid: boolean
}

export interface DropzoneState {
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * Whether the file input is in read-only mode
   */
  readOnly: boolean
  /**
   * Whether the user is dragging something over the dropzone element
   */
  dragging: boolean
  /**
   * Whether the dragged files look acceptable, from their types and count
   */
  dragAccept: boolean
  /**
   * Whether a dragged file has a type `accept` rules out, or there are too many
   */
  dragReject: boolean
  /**
   * Whether the file input is invalid
   */
  invalid: boolean
}

export interface TriggerState {
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * Whether the file input is in read-only mode
   */
  readOnly: boolean
  /**
   * Whether the file input is invalid
   */
  invalid: boolean
}

export interface ItemGroupState {
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * The type of items in the group
   */
  type: ItemType
}

export interface ItemState {
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * Whether the file input is in read-only mode
   */
  readOnly: boolean
  /**
   * The type of the item
   */
  type: ItemType
}

export interface DropzoneProps {
  /**
   * Whether to disable the click event on the dropzone
   */
  disableClick?: boolean | undefined
}

export interface FileUploadApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the user is dragging something over the root element
   */
  dragging: boolean
  /**
   * Whether the user is focused on the dropzone element
   */
  focused: boolean
  /**
   * Whether the file input is disabled
   */
  disabled: boolean
  /**
   * Whether the file input is in read-only mode
   */
  readOnly: boolean
  /**
   * Whether files are currently being transformed via `transformFiles`
   */
  transforming: boolean
  /**
   * The error from the last `transformFiles` call, until the next one starts
   */
  transformError: unknown
  /**
   * Whether the maximum number of files has been reached
   */
  maxFilesReached: boolean
  /**
   * The number of files that can still be added
   */
  remainingFiles: number
  /**
   * Function to open the file dialog
   */
  openFilePicker: VoidFunction
  /**
   * Function to focus the trigger, or the dropzone when there's no trigger
   */
  focus: VoidFunction
  /**
   * Removes the file from the list. The file itself is untouched.
   */
  removeFile: (file: File, type?: ItemType | undefined) => void
  /**
   * The accepted files that have been dropped or selected
   */
  acceptedFiles: File[]
  /**
   * The files that have been rejected
   */
  rejectedFiles: FileRejection[]
  /**
   * Checks the files, then replaces the list with them
   */
  setFiles: (files: File[]) => void
  /**
   * Checks the files, then adds them to the list
   */
  addFiles: (files: File[] | FileList) => void
  /**
   * Clears the accepted files
   */
  clearFiles: VoidFunction
  /**
   * Clears the rejected files
   */
  clearRejectedFiles: VoidFunction
  /**
   * Returns the formatted file size (e.g. 1.2MB)
   */
  getFileSize: (file: File) => string
  /**
   * Returns the preview url of a file.
   * Returns a function to revoke the url.
   */
  createFileUrl: (file: File, cb: (url: string) => void) => VoidFunction
  /**
   * Sets the clipboard files
   * Returns `true` if the clipboard data contains files, `false` otherwise.
   */
  setClipboardFiles: (dt: DataTransfer | null) => boolean

  getLabelProps: () => T["label"]
  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  /**
   * Returns the state of the dropzone
   */
  getDropzoneState: () => DropzoneState
  getDropzoneProps: (props?: DropzoneProps) => T["element"]
  /**
   * Returns the state of the trigger
   */
  getTriggerState: () => TriggerState
  getTriggerProps: () => T["button"]
  getHiddenInputProps: () => T["input"]
  /**
   * Returns the state of the item group
   */
  getItemGroupState: (props: ItemGroupProps) => ItemGroupState
  getItemGroupProps: (props?: ItemGroupProps) => T["element"]
  /**
   * Returns the state of the item
   */
  getItemState: (props: ItemProps) => ItemState
  getItemProps: (props: ItemProps) => T["element"]
  getItemNameProps: (props: ItemProps) => T["element"]
  getItemPreviewProps: (props: ItemProps) => T["element"]
  getItemPreviewImageProps: (props: ItemPreviewImageProps) => T["img"]
  getItemSizeTextProps: (props: ItemProps) => T["element"]
  getItemRemoveTriggerProps: (props: ItemProps) => T["button"]
  getClearTriggerProps: () => T["button"]
}

export type { FileMimeType }
