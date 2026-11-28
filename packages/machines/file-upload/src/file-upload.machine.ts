import { createMachine } from "@zag-js/core"
import { addGlobalEvent, AnimationFrame, contains, getEventTarget } from "@zag-js/dom-query"
import { trackFormControl } from "@zag-js/dom-query/form"
import { getAcceptAttrString, isAcceptedDragType, isFileEqual } from "@zag-js/utils/file"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { callAll } from "@zag-js/utils/functions"
import { warn } from "@zag-js/utils/guard"
import * as dom from "./file-upload.dom"
import type { FileRejection, FileUploadSchema } from "./file-upload.types"
import { announce, commitFiles, getEventFiles, isFilesWithinRange, setInputFiles } from "./file-upload.utils"

export const machine = createMachine<FileUploadSchema>({
  props({ props }) {
    return {
      multiple: false,
      allowDrop: true,
      preventDocumentDrop: true,
      defaultAcceptedFiles: [],
      ...props,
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
    }
  },

  context({ prop, bindable }) {
    return {
      acceptedFiles: bindable<File[]>(() => ({
        defaultValue: prop("defaultAcceptedFiles"),
        value: prop("acceptedFiles"),
        isEqual: (a, b) => a.length === b?.length && a.every((file, i) => isFileEqual(file, b[i])),
        hash(value) {
          return value.map((file) => `${file.name}-${file.size}`).join(",")
        },
      })),
      rejectedFiles: bindable<FileRejection[]>(() => ({
        defaultValue: [],
        isEqual: (a, b) => a.length === b?.length && a.every((file, i) => isFileEqual(file.file, b[i].file)),
      })),
      transforming: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      dragStatus: bindable<"accept" | "reject" | null>(() => ({
        defaultValue: null,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      internalDrag: bindable<boolean>(() => ({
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
    "FILES.SET": {
      actions: ["setFiles"],
    },
    "FILE.SELECT": {
      actions: ["setEventFiles", "syncInputElement"],
    },
    "INPUT.CANCEL": {
      actions: ["restoreInputFiles"],
    },
    "FORM.RESET": {
      actions: ["resetFiles", "restoreInputFilesAfterReset"],
    },
    // focus first: the remove trigger unmounts with its item
    "FILE.REMOVE": {
      actions: ["restoreFocusAfterRemove", "removeFile", "announceFileRemoved"],
    },
    "FILES.CLEAR": {
      actions: ["restoreFocusAfterClear", "clearFiles"],
    },
    "REJECTED_FILES.CLEAR": {
      actions: ["clearRejectedFiles"],
    },
  },

  // so a form submits the default files
  entry: ["restoreInputFiles"],

  exit: ["cancelFocusFrame", "cancelPickerFrame", "cancelResetFrame"],

  effects: ["preventDocumentDrop", "trackLiveRegion", "trackInputCancelEvent", "trackFormControl", "trackPageDrag"],

  states: {
    idle: {
      on: {
        OPEN: {
          actions: ["openFilePicker"],
        },
        "DROPZONE.CLICK": {
          actions: ["openFilePicker"],
        },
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
        OPEN: {
          actions: ["openFilePicker"],
        },
        "DROPZONE.CLICK": {
          actions: ["openFilePicker"],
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
      preventDocumentDrop({ prop, computed, scope }) {
        if (!prop("preventDocumentDrop")) return
        if (!prop("allowDrop")) return
        if (computed("disabled")) return
        const doc = scope.getDoc()
        const onDragOver = (event: DragEvent) => {
          event?.preventDefault()
        }
        const onDrop = (event: DragEvent) => {
          if (contains(dom.getRootEl(scope), getEventTarget(event))) return
          event.preventDefault()
        }
        return callAll(addGlobalEvent(doc, "dragover", onDragOver), addGlobalEvent(doc, "drop", onDrop))
      },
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
      trackInputCancelEvent({ scope, send }) {
        const inputEl = dom.getHiddenInputEl(scope)
        if (!inputEl) return
        // opening the picker empties the input
        return addGlobalEvent(inputEl, "cancel", () => send({ type: "INPUT.CANCEL" }))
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
      trackPageDrag({ scope, context }) {
        const doc = scope.getDoc()
        const end = () => context.set("internalDrag", false)
        return callAll(
          addGlobalEvent(doc, "dragstart", () => context.set("internalDrag", true), { capture: true }),
          addGlobalEvent(doc, "dragend", end, { capture: true }),
          addGlobalEvent(doc, "drop", end, { capture: true }),
        )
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
      syncInputElement({ scope, context }) {
        queueMicrotask(() => {
          const inputEl = dom.getHiddenInputEl(scope)
          if (!inputEl) return
          if (!setInputFiles(inputEl, context.get("acceptedFiles"))) return
          const win = scope.getWin()
          inputEl.dispatchEvent(new win.Event("change", { bubbles: true }))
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
        const { computed, context, event, prop } = params

        const currentAcceptedFiles = context.get("acceptedFiles")
        const currentRejectedFiles = context.get("rejectedFiles")

        const { acceptedFiles, rejectedFiles } = getEventFiles(
          params,
          event.files,
          currentAcceptedFiles,
          currentRejectedFiles,
        )

        const set = (files: File[]) => {
          const multiple = computed("multiple")
          const added = multiple ? files : files.slice(0, 1)
          if (!multiple && !added.length && !rejectedFiles.length) return

          let nextAccepted: File[] | undefined
          if (multiple) nextAccepted = [...context.get("acceptedFiles"), ...added]
          else if (added.length) nextAccepted = added
          commitFiles(params, { acceptedFiles: nextAccepted, rejectedFiles, incoming: true }, event.reason ?? "picker")

          announce(params, (t) => {
            const messages: string[] = []
            if (added.length) messages.push(t.filesAdded(added))
            if (rejectedFiles.length) messages.push(t.filesRejected(rejectedFiles))
            return messages.join(". ")
          })
        }

        const transform = prop("transformFiles")
        if (transform) {
          context.set("transforming", true)
          transform(acceptedFiles)
            .then(set)
            .catch((err) => {
              warn(`[zag-js/file-upload] error transforming files\n${err}`)
            })
            .finally(() => {
              context.set("transforming", false)
            })
        } else {
          set(acceptedFiles)
        }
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
        refs.get("focusFrame").request(() => {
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
        refs.get("focusFrame").request(() => dom.getFallbackFocusEl(scope)?.focus())
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      cancelPickerFrame({ refs }) {
        refs.get("pickerFrame").cancel()
      },
      cancelResetFrame({ refs }) {
        refs.get("resetFrame").cancel()
      },
    },
  },
})
