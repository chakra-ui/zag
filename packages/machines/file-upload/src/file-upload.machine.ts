import { createMachine } from "@zag-js/core"
import { addGlobalEvent, AnimationFrame, contains, getEventTarget, isFocusOutside } from "@zag-js/dom-query"
import { trackFormControl } from "@zag-js/dom-query/form"
import {
  getAcceptAttrString,
  getDragDetails,
  isAcceptedDragType,
  isFileEqual,
  readDroppedFiles,
  getFileKey,
} from "@zag-js/utils/file"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { parts } from "./file-upload.anatomy"
import * as dom from "./file-upload.dom"
import type { FileRejection, FileUploadSchema, TransformState } from "./file-upload.types"
import {
  announce,
  commitFiles,
  getEventFiles,
  isFilesWithinRange,
  sameFiles,
  sameRejections,
  setInputFiles,
} from "./file-upload.utils"

export const machine = createMachine<FileUploadSchema>({
  props({ props }) {
    return {
      multiple: false,
      pageDropBehavior: "prevent",
      allowDrop: true,
      defaultAcceptedFiles: [],
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  initialState() {
    return "idle"
  },

  refs() {
    return {
      liveRegion: null,
      focusFrame: AnimationFrame.create(),
      pickerFrame: AnimationFrame.create(),
      resetFrame: AnimationFrame.create(),
      transformController: null,
      dispatchingChange: false,
    }
  },

  context({ prop, bindable }) {
    return {
      acceptedFiles: bindable<File[]>(() => ({
        defaultValue: prop("defaultAcceptedFiles"),
        value: prop("acceptedFiles"),
        isEqual: (a, b) => !!b && sameFiles(a, b),
        hash(value) {
          return value.map(getFileKey).join(",")
        },
      })),
      rejectedFiles: bindable<FileRejection[]>(() => ({
        defaultValue: [],
        isEqual: (a, b) => !!b && sameRejections(a, b),
      })),
      transformState: bindable<TransformState>(() => ({
        defaultValue: { status: "idle", error: null },
      })),
      dragStatus: bindable<"accept" | "reject" | null>(() => ({
        defaultValue: null,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
    }
  },

  computed: {
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    acceptAttr: ({ prop }) => getAcceptAttrString(prop("accept")),
    multiple: ({ prop }) => !!(prop("multiple") || prop("directory")),
    maxFiles: ({ prop, computed }) => (computed("multiple") ? (prop("maxFiles") ?? Infinity) : 1),
  },

  watch({ track, context, action, prop, computed, send }) {
    track([() => context.hash("acceptedFiles")], () => {
      action(["syncInputElement"])
    })

    // A disabled dropzone ignores the drag's leave and drop, so end the drag here
    track([() => !!(computed("disabled") || prop("readOnly"))], () => {
      if (computed("disabled") || prop("readOnly")) send({ type: "DROPZONE.DRAG_LEAVE" })
    })
  },

  on: {
    OPEN: {
      actions: ["openFilePicker"],
    },
    "DROPZONE.CLICK": {
      actions: ["openFilePicker"],
    },
    // a folder's files arrive after the drag ended
    "DROPZONE.DROP": {
      actions: ["setEventFiles"],
    },
    "FILES.SET": {
      actions: ["abortTransform", "setFiles"],
    },
    "FILE.SELECT": {
      actions: ["setEventFiles", "restoreInputFiles"],
    },
    "INPUT.CANCEL": {
      actions: ["restoreInputFiles"],
    },
    "FORM.RESET": {
      actions: ["abortTransform", "resetFiles", "restoreInputFilesAfterReset"],
    },
    // focus first: the remove trigger unmounts with its item
    "FILE.REMOVE": {
      actions: ["restoreFocusAfterRemove", "removeFile", "announceFileRemoved"],
    },
    "FILES.CLEAR": {
      actions: ["abortTransform", "restoreFocusAfterClear", "clearFiles"],
    },
    "REJECTED_FILES.CLEAR": {
      actions: ["clearRejectedFiles"],
    },
  },

  // so a form submits the default files
  entry: ["restoreInputFiles"],

  exit: ["cancelFrames", "abortTransform"],

  effects: ["trackLiveRegion", "trackInputEvents", "trackFormControl", "trackPageDrag"],

  states: {
    idle: {
      on: {
        "DROPZONE.FOCUS": {
          target: "focused",
        },
        "DROPZONE.DRAG_OVER": {
          target: "dragging",
          actions: ["setDragStatus"],
        },
      },
    },
    focused: {
      on: {
        "DROPZONE.BLUR": {
          target: "idle",
        },
        "DROPZONE.DRAG_OVER": {
          target: "dragging",
          actions: ["setDragStatus"],
        },
      },
    },
    dragging: {
      exit: ["clearDragStatus"],
      on: {
        "DROPZONE.DROP": {
          target: "idle",
          actions: ["setEventFiles"],
        },
        "DROPZONE.DRAG_LEAVE": {
          target: "idle",
        },
      },
    },
  },

  implementations: {
    effects: {
      trackLiveRegion({ refs, scope }) {
        // inside the root so a modal doesn't hide it
        const liveRegion = createLiveRegion({
          level: "polite",
          document: scope.getDoc(),
          root: () => dom.getRootEl(scope),
        })
        refs.set("liveRegion", liveRegion)
        return () => liveRegion.destroy()
      },
      // Captured at the root so an input that renders later, or is replaced, still works
      trackInputEvents({ scope, send, refs, computed, prop }) {
        const rootNode = scope.getRootNode()

        const getInputEl = (event: Event) => {
          const target = getEventTarget<HTMLInputElement>(event)
          return target?.matches(scope.selector(parts.hiddenInput)) ? target : null
        }

        // The browser fires these before the files are checked; the machine fires its own afterwards
        const onInput = (event: Event) => {
          if (!getInputEl(event) || refs.get("dispatchingChange")) return
          event.stopPropagation()
        }

        const onChange = (event: Event) => {
          const inputEl = getInputEl(event)
          if (!inputEl || refs.get("dispatchingChange")) return
          event.stopPropagation()
          if (computed("disabled") || prop("readOnly")) return
          send({ type: "FILE.SELECT", files: Array.from(inputEl.files ?? []), reason: "picker" })
        }

        // opening the picker empties the input
        const onCancel = (event: Event) => {
          if (getInputEl(event)) send({ type: "INPUT.CANCEL" })
        }

        const cleanups = [
          addGlobalEvent(rootNode, "input", onInput, { capture: true }),
          addGlobalEvent(rootNode, "change", onChange, { capture: true }),
          addGlobalEvent(rootNode, "cancel", onCancel, { capture: true }),
        ]

        return () => cleanups.forEach((cleanup) => cleanup())
      },
      trackFormControl({ scope, context, send }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "FORM.RESET" })
          },
        })
      },
      trackPageDrag({ prop, computed, scope, send }) {
        return dom.trackPageDrag(scope.getDoc(), {
          getBehavior() {
            if (!prop("allowDrop") || computed("disabled")) return "allow"
            const behavior = prop("pageDropBehavior")
            return behavior === "accept" && prop("readOnly") ? "prevent" : behavior
          },
          onEnter(dataTransfer) {
            send({ type: "DROPZONE.DRAG_OVER", ...getDragDetails(dataTransfer) })
          },
          onLeave() {
            send({ type: "DROPZONE.DRAG_LEAVE" })
          },
          onDrop(dataTransfer) {
            readDroppedFiles(dataTransfer, prop("directory"), (files) => {
              send({ type: "DROPZONE.DROP", files, reason: "drop" })
            })
          },
        })
      },
    },

    actions: {
      setDragStatus(params) {
        const { context, event, computed } = params
        const types: string[] = event.types ?? []
        const tooMany = !isFilesWithinRange(params, event.count, context.get("acceptedFiles"))
        const rejected = tooMany || types.some((type) => !isAcceptedDragType(type, computed("acceptAttr")))
        context.set("dragStatus", rejected ? "reject" : "accept")
      },
      clearDragStatus({ context }) {
        context.set("dragStatus", null)
      },
      syncInputElement({ scope, context, refs }) {
        queueMicrotask(() => {
          const inputEl = dom.getHiddenInputEl(scope)
          if (!inputEl) return
          setInputFiles(inputEl, context.get("acceptedFiles"))
          const win = scope.getWin()
          refs.set("dispatchingChange", true)
          inputEl.dispatchEvent(new win.Event("input", { bubbles: true }))
          inputEl.dispatchEvent(new win.Event("change", { bubbles: true }))
          refs.set("dispatchingChange", false)
        })
      },
      restoreInputFiles({ scope, context }) {
        const inputEl = dom.getHiddenInputEl(scope)
        if (inputEl) setInputFiles(inputEl, context.get("acceptedFiles"))
      },
      restoreInputFilesAfterReset({ scope, context, refs }) {
        // the form empties the input after its reset event
        refs.get("resetFrame").request(() => {
          const inputEl = dom.getHiddenInputEl(scope)
          if (inputEl) setInputFiles(inputEl, context.get("acceptedFiles"))
        })
      },
      openFilePicker({ scope, refs }) {
        refs.get("pickerFrame").request(() => {
          dom.getHiddenInputEl(scope)?.click()
        })
      },
      setFiles(params) {
        const { computed, event } = params
        const { acceptedFiles, rejectedFiles } = getEventFiles(params, event.files)
        const nextAccepted = computed("multiple") ? acceptedFiles : acceptedFiles.slice(0, 1)
        commitFiles(params, { acceptedFiles: nextAccepted, rejectedFiles, incoming: true }, event.reason ?? "script")
      },
      setEventFiles(params) {
        const { computed, context, event, prop, refs } = params

        const currentAcceptedFiles = context.get("acceptedFiles")
        const currentRejectedFiles = context.get("rejectedFiles")

        const { acceptedFiles, rejectedFiles } = getEventFiles(
          params,
          event.files,
          currentAcceptedFiles,
          currentRejectedFiles,
        )

        const set = (files: File[], rejected: FileRejection[]) => {
          const multiple = computed("multiple")
          const added = multiple ? files : files.slice(0, 1)
          if (!multiple && !added.length && !rejected.length) return

          let nextAccepted: File[] | undefined
          if (multiple) nextAccepted = [...context.get("acceptedFiles"), ...added]
          else if (added.length) nextAccepted = added
          commitFiles(
            params,
            { acceptedFiles: nextAccepted, rejectedFiles: rejected, incoming: true },
            event.reason ?? "picker",
          )

          announce(params, (t) => {
            const messages: string[] = []
            if (added.length) messages.push(t.filesAdded(added))
            if (rejected.length) messages.push(t.filesRejected(rejected))
            return messages.join(". ")
          })
        }

        const transform = prop("transformFiles")
        if (!transform) {
          set(acceptedFiles, rejectedFiles)
          return
        }

        // a newer batch aborts the pending one, and an aborted result is dropped even if the signal was ignored
        refs.get("transformController")?.abort()
        const controller = new AbortController()
        const { signal } = controller
        refs.set("transformController", controller)
        context.set("transformState", { status: "pending", error: null })

        transform(acceptedFiles, { signal }).then(
          (files) => {
            if (signal.aborted) return
            refs.set("transformController", null)
            context.set("transformState", { status: "idle", error: null })
            set(files, rejectedFiles)
          },
          (error) => {
            if (signal.aborted) return
            refs.set("transformController", null)
            context.set("transformState", { status: "error", error })
            const failed = acceptedFiles.map((file) => ({ file, errors: ["TRANSFORM_FAILED" as const] }))
            set([], [...rejectedFiles, ...failed])
          },
        )
      },
      removeFile(params) {
        const { context, event } = params
        const reason = event.reason ?? "script"
        if (event.itemType === "rejected") {
          const rejectedFiles = context.get("rejectedFiles").filter((item) => !isFileEqual(item.file, event.file))
          commitFiles(params, { rejectedFiles }, reason)
        } else {
          const acceptedFiles = context.get("acceptedFiles").filter((file) => !isFileEqual(file, event.file))
          commitFiles(params, { acceptedFiles }, reason)
        }
      },
      announceFileRemoved(params) {
        announce(params, (t) => t.fileRemoved(params.event.file))
      },
      restoreFocusAfterRemove({ context, event, scope, refs }) {
        const itemType = event.itemType === "rejected" ? "rejected" : "accepted"
        const files =
          itemType === "rejected" ? context.get("rejectedFiles").map((item) => item.file) : context.get("acceptedFiles")
        const index = files.findIndex((file) => isFileEqual(file, event.file))
        // skip programmatic removals
        const triggerEl = dom.getItemRemoveTriggerEls(scope, itemType)[index]
        if (index === -1 || !contains(triggerEl, scope.getActiveElement())) return
        // next item, or the previous one if the last was removed
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const remaining = dom.getItemRemoveTriggerEls(scope, itemType)
          const target = remaining[Math.min(index, remaining.length - 1)] ?? dom.getFallbackFocusEl(scope)
          target?.focus()
        })
      },
      clearRejectedFiles(params) {
        commitFiles(params, { rejectedFiles: [] }, params.event.reason ?? "script")
      },
      clearFiles(params) {
        commitFiles(params, { acceptedFiles: [], rejectedFiles: [] }, params.event.reason ?? "script")
      },
      resetFiles(params) {
        commitFiles(params, { acceptedFiles: params.context.initial("acceptedFiles"), rejectedFiles: [] }, "form-reset")
      },
      restoreFocusAfterClear({ scope, refs }) {
        // the clear trigger hides once the list is empty
        if (!contains(dom.getClearTriggerEl(scope), scope.getActiveElement())) return
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getFallbackFocusEl(scope)?.focus()
        })
      },
      abortTransform({ context, refs }) {
        const controller = refs.get("transformController")
        if (!controller) return
        controller.abort()
        refs.set("transformController", null)
        context.set("transformState", { status: "idle", error: null })
      },
      cancelFrames({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("pickerFrame").cancel()
        refs.get("resetFrame").cancel()
      },
    },
  },
})
