import { createMachine } from "@zag-js/core"
import { addGlobalEvent, AnimationFrame, contains } from "@zag-js/dom-query"
import { trackFormControl } from "@zag-js/dom-query/form"
import { getAcceptAttrString, getFileEntries, isAcceptedDragType, isFileEqual } from "@zag-js/utils/file"
import { flatArray } from "@zag-js/utils/array"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import * as dom from "./file-upload.dom"
import type { FileRejection, FileUploadSchema, TransformState } from "./file-upload.types"
import { announce, commitFiles, getEventFiles, isFilesWithinRange, setInputFiles } from "./file-upload.utils"

export const machine = createMachine<FileUploadSchema>({
  props({ props }) {
    return {
      multiple: false,
      documentDropBehavior: "prevent",
      allowDrop: true,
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
      pendingTransform: null,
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

  exit: ["cancelFrames"],

  effects: ["trackLiveRegion", "trackInputCancelEvent", "trackFormControl", "trackDocumentDrag"],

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
      trackDocumentDrag({ prop, computed, scope, send }) {
        return dom.trackDocumentDrag(scope.getDoc(), {
          getBehavior() {
            if (!prop("allowDrop") || computed("disabled")) return "allow"
            const behavior = prop("documentDropBehavior")
            return behavior === "accept" && prop("readOnly") ? "prevent" : behavior
          },
          onEnter(dataTransfer) {
            const items = Array.from(dataTransfer.items).filter((item) => item.kind === "file")
            send({ type: "DROPZONE.DRAG_OVER", count: items.length, types: items.map((item) => item.type) })
          },
          onLeave() {
            send({ type: "DROPZONE.DRAG_LEAVE" })
          },
          onDrop(dataTransfer) {
            getFileEntries(dataTransfer.items, prop("directory")).then((files) => {
              send({ type: "DROPZONE.DROP", files: flatArray(files), reason: "drop" })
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

        // a newer batch replaces the pending transform, so a slower, older one is ignored
        const pending = transform(acceptedFiles)
        refs.set("pendingTransform", pending)
        context.set("transformState", { status: "pending", error: null })
        const isLatest = () => refs.get("pendingTransform") === pending

        pending.then(
          (files) => {
            if (!isLatest()) return
            refs.set("pendingTransform", null)
            context.set("transformState", { status: "idle", error: null })
            set(files, rejectedFiles)
          },
          (error) => {
            if (!isLatest()) return
            refs.set("pendingTransform", null)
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
      cancelFrames({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("pickerFrame").cancel()
        refs.get("resetFrame").cancel()
      },
    },
  },
})
