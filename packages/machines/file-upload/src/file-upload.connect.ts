import { contains, dataAttr, getEventTarget, visuallyHiddenStyle } from "@zag-js/dom-query"
import { getFileEntries } from "@zag-js/utils/file"
import { formatBytes } from "@zag-js/utils/i18n"
import { type NormalizeProps, type PropTypes } from "@zag-js/types"
import { flatArray } from "@zag-js/utils/array"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./file-upload.anatomy"
import * as dom from "./file-upload.dom"
import type {
  DropzoneState,
  FileUploadApi,
  FileUploadService,
  ItemGroupProps,
  ItemGroupState,
  ItemProps,
  ItemState,
  ItemType,
  RootState,
  TriggerState,
} from "./file-upload.types"
import { defaultTranslations } from "./file-upload.translations"
import { isEventWithFiles } from "./file-upload.utils"

const DEFAULT_ITEM_TYPE: ItemType = "accepted"

const INTERACTIVE_SELECTOR =
  "button, a[href], input:not([type='file']), select, textarea, [tabindex], [contenteditable]"

function isInteractiveTarget(element: HTMLElement | null, container: HTMLElement): boolean {
  if (!element || element.getAttribute("type") === "file") return false
  const interactive = element.closest(INTERACTIVE_SELECTOR)
  return interactive != container && contains(container, interactive)
}

export function connect<T extends PropTypes>(
  service: FileUploadService,
  normalize: NormalizeProps<T>,
): FileUploadApi<T> {
  const { state, send, prop, computed, scope, context } = service
  const disabled = computed("disabled")
  const readOnly = !!prop("readOnly")
  const required = !!prop("required")
  const allowDrop = prop("allowDrop")
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const dragging = state.matches("dragging")
  const dragAccept = dragging && context.get("dragStatus") === "accept"
  const dragReject = dragging && context.get("dragStatus") === "reject"
  const focused = state.matches("focused") && !disabled

  const acceptedFiles = context.get("acceptedFiles")
  const maxFiles = computed("maxFiles")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { disabled, readOnly, dragging, dragAccept, dragReject }
  }

  function getDropzoneState(): DropzoneState {
    return { disabled, readOnly, dragging, dragAccept, dragReject, invalid: !!prop("invalid") }
  }

  function getTriggerState(): TriggerState {
    return { disabled, readOnly, invalid: !!prop("invalid") }
  }

  function getItemGroupState(props: ItemGroupProps): ItemGroupState {
    const { type = DEFAULT_ITEM_TYPE } = props
    return { disabled, type }
  }

  function getItemState(props: ItemProps): ItemState {
    const { type = DEFAULT_ITEM_TYPE } = props
    return { disabled, readOnly, type }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    dragging,
    focused,
    disabled,
    readOnly,
    transforming: context.get("transformState").status === "pending",
    transformError: context.get("transformState").error,
    maxFilesReached: acceptedFiles.length >= maxFiles,
    remainingFiles: Math.max(0, maxFiles - acceptedFiles.length),
    openFilePicker() {
      if (disabled || readOnly) return
      send({ type: "OPEN" })
    },
    focus() {
      dom.getFallbackFocusEl(scope)?.focus()
    },
    removeFile(file, type = DEFAULT_ITEM_TYPE) {
      if (disabled || readOnly) return
      send({ type: "FILE.REMOVE", file, itemType: type, reason: "script" })
    },
    acceptedFiles,
    rejectedFiles: context.get("rejectedFiles"),
    setFiles(files) {
      if (disabled || readOnly) return
      send({ type: "FILES.SET", files, count: files.length, reason: "script" })
    },
    addFiles(files) {
      if (disabled || readOnly) return
      send({ type: "FILE.SELECT", files: Array.from(files), reason: "script" })
    },
    clearRejectedFiles() {
      if (disabled || readOnly) return
      send({ type: "REJECTED_FILES.CLEAR", reason: "script" })
    },
    clearFiles() {
      if (disabled || readOnly) return
      send({ type: "FILES.CLEAR", reason: "script" })
    },
    getFileSize(file) {
      return formatBytes(file.size, prop("locale"))
    },
    createFileUrl(file: File, cb: (url: string) => void) {
      const win = scope.getWin()
      const url = win.URL.createObjectURL(file)
      cb(url)
      return () => win.URL.revokeObjectURL(url)
    },
    setClipboardFiles(dt) {
      if (disabled || readOnly) return false
      const items = Array.from(dt?.items ?? [])
      const files = items.reduce<File[]>((acc, item) => {
        if (item.kind !== "file") return acc
        const file = item.getAsFile()
        if (!file) return acc
        return [...acc, file]
      }, [])
      if (!files.length) return false
      send({ type: "FILE.SELECT", files, reason: "paste" })
      return true
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(rootState.disabled),
        "data-readonly": dataAttr(rootState.readOnly),
        "data-dragging": dataAttr(rootState.dragging),
        "data-drag-accept": dataAttr(rootState.dragAccept),
        "data-drag-reject": dataAttr(rootState.dragReject),
      })
    },

    getDropzoneState,
    getDropzoneProps(props = {}) {
      const dropzoneState = getDropzoneState()

      // the document takes the drops; the dropzone only shows the drag
      if (prop("documentDropBehavior") === "accept") {
        return normalize.element({
          ...parts.dropzone.attrs(scope.id),
          dir: prop("dir"),
          "aria-hidden": true,
          "data-disabled": dataAttr(dropzoneState.disabled),
          "data-dragging": dataAttr(dropzoneState.dragging),
          "data-drag-accept": dataAttr(dropzoneState.dragAccept),
          "data-drag-reject": dataAttr(dropzoneState.dragReject),
        })
      }

      return normalize.element({
        ...parts.dropzone.attrs(scope.id),
        dir: prop("dir"),
        tabIndex: disabled || readOnly || props.disableClick ? undefined : 0,
        role: props.disableClick ? "application" : "button",
        "aria-label": translations.dropzone,
        "aria-disabled": disabled || readOnly || undefined,
        "data-invalid": dataAttr(dropzoneState.invalid),
        "data-disabled": dataAttr(dropzoneState.disabled),
        "data-readonly": dataAttr(dropzoneState.readOnly),
        "data-dragging": dataAttr(dropzoneState.dragging),
        "data-drag-accept": dataAttr(dropzoneState.dragAccept),
        "data-drag-reject": dataAttr(dropzoneState.dragReject),
        onKeyDown(event) {
          if (disabled || readOnly) return
          if (event.defaultPrevented) return

          const target = getEventTarget<HTMLElement>(event)
          if (!contains(event.currentTarget, target)) return
          if (isInteractiveTarget(target, event.currentTarget)) return

          if (props.disableClick) return
          if (event.key !== "Enter" && event.key !== " ") return
          send({ type: "DROPZONE.CLICK", src: "keydown" })
        },
        onClick(event) {
          if (disabled || readOnly) return
          if (event.defaultPrevented) return
          if (props.disableClick) return

          const target = getEventTarget<HTMLElement>(event)
          if (!contains(event.currentTarget, target)) return
          if (isInteractiveTarget(target, event.currentTarget)) return

          // prevent opening the file dialog when clicking on the label (to avoid double opening)
          if (event.currentTarget.localName === "label") {
            event.preventDefault()
          }
          send({ type: "DROPZONE.CLICK" })
        },
        onDragOver(event) {
          if (disabled || readOnly) return
          if (!allowDrop) return
          if (dom.isDragFromPage(scope.getDoc())) return
          event.preventDefault()
          event.stopPropagation()
          try {
            event.dataTransfer.dropEffect = "copy"
          } catch {}

          const hasFiles = isEventWithFiles(event)
          if (!hasFiles) return

          const items = Array.from(event.dataTransfer.items).filter((item) => item.kind === "file")
          send({ type: "DROPZONE.DRAG_OVER", count: items.length, types: items.map((item) => item.type) })
        },
        onDragLeave(event) {
          if (disabled || readOnly) return
          if (!allowDrop) return
          if (contains(event.currentTarget, event.relatedTarget)) return
          send({ type: "DROPZONE.DRAG_LEAVE" })
        },
        onDrop(event) {
          if (disabled || readOnly) return
          if (dom.isDragFromPage(scope.getDoc())) return
          if (allowDrop) {
            event.preventDefault()
            event.stopPropagation()
          }

          const hasFiles = isEventWithFiles(event)
          if (!hasFiles) return

          getFileEntries(event.dataTransfer.items, prop("directory")).then((files) => {
            send({ type: "DROPZONE.DROP", files: flatArray(files), reason: "drop" })
          })
        },
        onFocus() {
          if (disabled || readOnly) return
          send({ type: "DROPZONE.FOCUS" })
        },
        onBlur() {
          if (disabled || readOnly) return
          send({ type: "DROPZONE.BLUR" })
        },
      })
    },

    getTriggerState,
    getTriggerProps() {
      const triggerState = getTriggerState()
      return normalize.button({
        ...parts.trigger.attrs(scope.id),
        dir: prop("dir"),
        disabled: triggerState.disabled || triggerState.readOnly,
        "data-disabled": dataAttr(triggerState.disabled),
        "data-readonly": dataAttr(triggerState.readOnly),
        "data-invalid": dataAttr(triggerState.invalid),
        type: "button",
        onClick(event) {
          if (disabled || readOnly) return
          // if trigger is wrapped within the dropzone, stop propagation to avoid double opening
          if (contains(dom.getDropzoneEl(scope), event.currentTarget)) {
            event.stopPropagation()
          }
          send({ type: "OPEN" })
        },
      })
    },

    getHiddenInputProps() {
      return normalize.input({
        id: dom.getHiddenInputId(scope),
        tabIndex: -1,
        disabled,
        type: "file",
        required: prop("required"),
        capture: prop("capture"),
        name: prop("name"),
        form: prop("form"),
        accept: computed("acceptAttr"),
        webkitdirectory: prop("directory") ? "" : undefined,
        multiple: computed("multiple"),
        // exclude from accessibility tree since the dropzone/trigger provides the accessible interface
        "aria-hidden": true,
        onClick(event) {
          event.stopPropagation()
          // keep the selected files and the native picker closed (e.g. via label click)
          if (readOnly) {
            event.preventDefault()
            return
          }
          // allow for re-selection of the same file
          event.currentTarget.value = ""
        },
        onInput(event) {
          if (disabled || readOnly) return
          const { files } = event.currentTarget
          send({ type: "FILE.SELECT", files: files ? Array.from(files) : [], reason: "picker" })
        },
        style: visuallyHiddenStyle,
      })
    },

    getItemGroupState,
    getItemGroupProps(props = {}) {
      const itemGroupState = getItemGroupState(props)
      return normalize.element({
        ...parts.itemGroup.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemGroupState.disabled),
        "data-type": itemGroupState.type,
      })
    },

    getItemState,
    getItemProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemState.disabled),
        "data-type": itemState.type,
      })
    },

    getItemNameProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemName.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemState.disabled),
        "data-type": itemState.type,
      })
    },

    getItemSizeTextProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemSizeText.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemState.disabled),
        "data-type": itemState.type,
      })
    },

    getItemPreviewProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemPreview.attrs(scope.id),
        dir: prop("dir"),
        "data-disabled": dataAttr(itemState.disabled),
        "data-type": itemState.type,
      })
    },

    getItemPreviewImageProps(props) {
      const { file, url } = props
      const itemState = getItemState(props)
      const isImage = file.type.startsWith("image/")
      if (!isImage) {
        throw new Error("Preview Image is only supported for image files")
      }
      return normalize.img({
        ...parts.itemPreviewImage.attrs(scope.id),
        alt: translations.itemPreview?.(file),
        src: url,
        "data-disabled": dataAttr(itemState.disabled),
        "data-type": itemState.type,
      })
    },

    getItemRemoveTriggerProps(props) {
      const { file } = props
      const itemState = getItemState(props)
      return normalize.button({
        ...parts.itemRemoveTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        disabled: itemState.disabled || itemState.readOnly,
        "data-disabled": dataAttr(itemState.disabled),
        "data-readonly": dataAttr(itemState.readOnly),
        "data-type": itemState.type,
        "aria-label": translations.removeFile?.(file),
        onClick() {
          if (itemState.disabled || itemState.readOnly) return
          send({ type: "FILE.REMOVE", file, itemType: itemState.type, reason: "remove-trigger" })
        },
      })
    },

    getLabelProps() {
      return normalize.label({
        ...parts.label.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getLabelId(scope),
        htmlFor: dom.getHiddenInputId(scope),
        "data-disabled": dataAttr(disabled),
        "data-invalid": dataAttr(prop("invalid")),
        "data-required": dataAttr(required),
      })
    },

    getClearTriggerProps() {
      return normalize.button({
        ...parts.clearTrigger.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        disabled: disabled || readOnly,
        hidden: acceptedFiles.length === 0,
        "data-disabled": dataAttr(disabled),
        "data-readonly": dataAttr(readOnly),
        onClick(event) {
          if (event.defaultPrevented) return
          if (disabled || readOnly) return
          send({ type: "FILES.CLEAR", reason: "clear-trigger" })
        },
      })
    },
  }
}
