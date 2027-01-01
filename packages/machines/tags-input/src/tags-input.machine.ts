import { autoResizeInput } from "@zag-js/dom-query/auto-resize"
import { setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { createGuards, createMachine, type Params } from "@zag-js/core"
import { AnimationFrame, contains, isFocusOutside } from "@zag-js/dom-query"
import { isCaretAtStart, restoreCursor } from "@zag-js/dom-query/caret"
import { trackInteractOutside } from "@zag-js/dom-query/interact-outside"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { isEqual, mergeWithDefault } from "@zag-js/utils/object"
import * as dom from "./tags-input.dom"
import { defaultTranslations } from "./tags-input.translations"
import type {
  HighlightChangeReason,
  InputValueChangeReason,
  TagsInputSchema,
  ValueChangeReason,
} from "./tags-input.types"
import { getPastedTags, getTagRejection } from "./tags-input.utils"

const { and, not, or } = createGuards<TagsInputSchema>()

export const machine = createMachine<TagsInputSchema>({
  props({ props }) {
    return {
      dir: "ltr",
      addOnPaste: false,
      editable: false,
      validate: () => true,
      allowDuplicates: false,
      delimiter: ",",
      defaultValue: [],
      defaultInputValue: "",
      max: Infinity,
      normalizeValue: (value: string) => value.trim(),
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  initialState({ prop }) {
    return prop("autoFocus") ? "focused.input" : "idle"
  },

  refs() {
    return {
      liveRegion: null,
      pasteReason: undefined,
      highlightReason: undefined,
      log: { current: null, prev: null },
      highlightFrame: AnimationFrame.create(),
      focusInputFrame: AnimationFrame.create(),
      pasteFrame: AnimationFrame.create(),
      warnFrame: AnimationFrame.create(),
      editInputFrame: AnimationFrame.create(),
    }
  },

  context({ bindable, prop, scope, getContext, getEvent, getRefs }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        isEqual,
        hash(value) {
          return value.join(", ")
        },
        onChange(value) {
          const reason = getRefs().get("pasteReason") ?? getEvent().src
          prop("onValueChange")?.({ value, reason: reason as ValueChangeReason | undefined })
        },
      })),
      inputValue: bindable(() => ({
        sync: true,
        defaultValue: prop("defaultInputValue"),
        value: prop("inputValue"),
        onChange(value) {
          const reason = getRefs().get("pasteReason") ?? getEvent().src
          prop("onInputValueChange")?.({ inputValue: value, reason: reason as InputValueChangeReason | undefined })
        },
      })),
      fieldsetDisabled: bindable(() => ({ defaultValue: false })),
      editedTagValue: bindable(() => ({ defaultValue: "" })),
      editedTagId: bindable<string | null>(() => ({ defaultValue: null })),
      editedTagIndex: bindable<number | null>(() => ({
        defaultValue: null,
        sync: true,
      })),
      highlightedTagId: bindable<string | null>(() => ({
        defaultValue: null,
        sync: true,
        onChange(id) {
          prop("onHighlightChange")?.({
            highlightedValue: dom.getValueOfItemId(scope, getContext().get("value"), id),
            reason: getRefs().get("highlightReason"),
          })
        },
      })),
    }
  },

  computed: {
    count: ({ context }) => context.get("value").length,
    valueAsString: ({ context }) => context.hash("value"),
    normalizedInputValue: ({ context, prop }) => prop("normalizeValue")(context.get("inputValue")),
    isDisabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    isInteractive: ({ prop, computed }) => !(prop("readOnly") || computed("isDisabled")),
    isAtMax: ({ context, prop }) => context.get("value").length === prop("max"),
    isOverflowing: ({ context, prop }) => context.get("value").length > prop("max"),
    highlightedValue: ({ context, scope }) =>
      dom.getValueOfItemId(scope, context.get("value"), context.get("highlightedTagId")),
  },

  watch({ track, context, action, computed, refs, send }) {
    track([() => computed("isDisabled")], () => {
      send({ type: "DISABLED.CHANGE", src: "script" })
    })
    track([() => computed("valueAsString")], () => {
      action(["dispatchChangeEvent", "checkHiddenInputs"])
    })
    track([() => context.get("editedTagValue")], () => {
      action(["syncEditedTagInputValue"])
    })
    track([() => context.get("inputValue")], () => {
      action(["syncInputElement"])
    })
    track([() => context.get("highlightedTagId")], () => {
      action(["logHighlightedTag"])
    })
    track([() => computed("isOverflowing")], () => {
      action(["invokeOnOverflow"])
    })
    track([() => JSON.stringify(refs.get("log"))], () => {
      action(["announceLog"])
    })
  },

  effects: ["trackLiveRegion", "trackFormControlState", "warnOnMissingHiddenInputs"],

  exit: ["clearLog", "cancelFrames"],

  on: {
    "DISABLED.CHANGE": [
      {
        // Enabled again before the browser moved focus
        guard: and(not("isDisabled"), "isInputFocused"),
        target: "focused.input",
      },
      {
        target: "idle",
        actions: ["clearHighlightedTag", "clearEditedTag", "clearEditedTagValue"],
      },
    ],
    "ITEM.DOUBLE_CLICK": {
      // internal: true,
      guard: "isTagEditable",
      target: "editing",
      actions: ["setEditedTag"],
    },
    "ITEM.POINTER_DOWN": {
      // internal: true,
      target: "focused.navigating",
      actions: ["highlightTag", "focusInput"],
    },
    "ITEM_REMOVE_TRIGGER.CLICK": {
      target: "focused.input",
      actions: ["removeTag"],
    },
    "INPUT_VALUE.SET": {
      actions: ["setInputValue"],
    },
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "VALUE.REMOVE": {
      actions: ["removeValue"],
    },
    "VALUE.CLEAR": {
      actions: ["clearTags", "clearInputValue", "focusInput"],
    },
    "VALUE.ADD": {
      actions: ["addTag"],
    },
    "INPUT.COMMIT": [
      {
        guard: and(or(not("isAtMax"), "allowOverflow"), not("isInputValueEmpty"), "isInputValueAccepted"),
        actions: ["addTag", "clearInputValue"],
      },
      {
        // Rejected: keep the text so it can be fixed, minus a typed delimiter; addTag reports why
        guard: and(or(not("isAtMax"), "allowOverflow"), not("isInputValueEmpty")),
        actions: ["addTag", "syncInputElement"],
      },
    ],
    "INPUT.BLUR": [
      { guard: "addOnBlur", actions: ["raiseCommitEvent"] },
      { guard: "clearOnBlur", actions: ["clearInputValue"] },
    ],
  },

  states: {
    idle: {
      on: {
        "INPUT.FOCUS": {
          target: "focused.input",
        },
        "ROOT.POINTER_DOWN": {
          guard: not("hasHighlightedTag"),
          target: "focused.input",
        },
      },
    },

    focused: {
      tags: ["focused"],
      initial: "input",
      effects: ["trackInteractOutside"],
      states: {
        input: {
          entry: ["focusInput", "clearHighlightedTag"],
          exit: ["cancelHighlight", "cancelFocusInput"],
          on: {
            "INPUT.CHANGE": {
              actions: ["setInputValue", "syncInputValue"],
            },
            INTERACT_OUTSIDE: [
              {
                guard: "addOnBlur",
                target: "idle",
                actions: ["raiseCommitEvent"],
              },
              {
                guard: "clearOnBlur",
                target: "idle",
                actions: ["clearInputValue"],
              },
              { target: "idle" },
            ],
            "INPUT.ENTER": {
              actions: ["raiseCommitEvent"],
            },
            "INPUT.DELIMITER": {
              actions: ["raiseCommitEvent"],
            },
            "INPUT.ARROW_LEFT": {
              guard: and("hasTags", "isCaretAtStart"),
              target: "focused.navigating",
              actions: ["highlightLastTag"],
            },
            "INPUT.BACKSPACE": {
              target: "focused.navigating",
              guard: and("hasTags", "isCaretAtStart"),
              actions: ["highlightLastTag"],
            },
            "INPUT.DELETE": {
              guard: "hasHighlightedTag",
              actions: ["removeHighlightedTag", "highlightTagAtIndex"],
            },
            "INPUT.PASTE": [
              {
                guard: "addOnPaste",
                actions: ["setInputValue", "syncInputValue", "addTagFromPaste"],
              },
              {
                actions: ["setInputValue", "syncInputValue"],
              },
            ],
          },
        },

        navigating: {
          exit: ["cancelHighlight", "cancelFocusInput"],
          on: {
            "INPUT.ARROW_RIGHT": [
              {
                guard: and("hasTags", "isCaretAtStart", not("isLastTagHighlighted")),
                actions: ["highlightNextTag"],
              },
              { target: "focused.input" },
            ],
            "INPUT.ARROW_LEFT": [
              {
                guard: not("isCaretAtStart"),
                target: "focused.input",
              },
              {
                actions: ["highlightPrevTag"],
              },
            ],
            INTERACT_OUTSIDE: {
              target: "idle",
              actions: ["clearHighlightedTag"],
            },
            "INPUT.ENTER": {
              guard: and("isTagEditable", "hasHighlightedTag"),
              target: "editing",
              actions: ["setEditedTag", "focusEditedTagInput"],
            },
            "INPUT.ARROW_DOWN": {
              target: "focused.input",
            },
            "INPUT.ESCAPE": {
              target: "focused.input",
            },
            "INPUT.CHANGE": {
              target: "focused.input",
              actions: ["setInputValue", "syncInputValue"],
            },
            "INPUT.BACKSPACE": [
              {
                guard: not("isCaretAtStart"),
                target: "focused.input",
              },
              {
                guard: "isFirstTagHighlighted",
                actions: ["removeHighlightedTag", "highlightFirstTag"],
              },
              {
                guard: "hasHighlightedTag",
                actions: ["removeHighlightedTag", "highlightPrevTag"],
              },
              {
                actions: ["highlightLastTag"],
              },
            ],
            "INPUT.DELETE": [
              {
                guard: not("isCaretAtStart"),
                target: "focused.input",
              },
              {
                target: "focused.input",
                actions: ["removeHighlightedTag", "highlightTagAtIndex"],
              },
            ],
            "INPUT.PASTE": [
              {
                guard: "addOnPaste",
                target: "focused.input",
                actions: ["setInputValue", "syncInputValue", "addTagFromPaste"],
              },
              {
                target: "focused.input",
                actions: ["setInputValue", "syncInputValue"],
              },
            ],
          },
        },
      },
    },

    editing: {
      tags: ["editing", "focused"],
      entry: ["focusEditedTagInput"],
      effects: ["autoResize"],
      on: {
        "ITEM_INPUT.CHANGE": {
          actions: ["setEditedTagValue"],
        },
        "ITEM_INPUT.ESCAPE": {
          target: "focused.navigating",
          actions: ["clearEditedTagValue", "focusInput", "clearEditedTag", "highlightTagAtIndex"],
        },
        "ITEM_INPUT.BLUR": [
          {
            guard: "isInputRelatedTarget",
            target: "focused.navigating",
            actions: ["clearEditedTagValue", "clearHighlightedTag", "clearEditedTag"],
          },
          {
            target: "idle",
            actions: ["clearEditedTagValue", "clearHighlightedTag", "clearEditedTag", "raiseInputBlurEvent"],
          },
        ],
        "ITEM_INPUT.ENTER": [
          {
            guard: "isEditedTagEmpty",
            target: "focused.navigating",
            actions: ["removeHighlightedTag", "focusInput", "clearEditedTag", "highlightTagAtIndex"],
          },
          {
            target: "focused.navigating",
            actions: ["commitEditedTag", "focusInput", "clearEditedTag", "highlightTagAtIndex"],
          },
        ],
      },
    },
  },

  implementations: {
    guards: {
      isDisabled: ({ computed }) => computed("isDisabled"),
      isInputFocused: ({ scope }) => dom.isInputFocused(scope),
      isInputRelatedTarget: ({ scope, event }) => event.relatedTarget === dom.getInputEl(scope),
      isAtMax: ({ computed }) => computed("isAtMax"),
      hasHighlightedTag: ({ context }) => context.get("highlightedTagId") != null,
      isFirstTagHighlighted: ({ context, scope }) => {
        const value = context.get("value")
        const firstItemId = dom.getItemId(scope, { value: value[0], index: 0 })
        return firstItemId === context.get("highlightedTagId")
      },
      isEditedTagEmpty: ({ context, prop }) => prop("normalizeValue")(context.get("editedTagValue")) === "",
      isLastTagHighlighted: ({ context, scope }) => {
        const value = context.get("value")
        const lastIndex = value.length - 1
        const lastItemId = dom.getItemId(scope, { value: value[lastIndex], index: lastIndex })
        return lastItemId === context.get("highlightedTagId")
      },
      isInputValueEmpty: ({ context, prop }) => prop("normalizeValue")(context.get("inputValue")).length === 0,
      isInputValueAccepted: ({ context, computed, prop }) => {
        const rejection = getTagRejection(computed("normalizedInputValue"), context.get("value"), {
          allowDuplicates: prop("allowDuplicates"),
          validate: prop("validate"),
        })
        return rejection == null
      },
      hasTags: ({ context }) => context.get("value").length > 0,
      allowOverflow: ({ prop }) => !!prop("allowOverflow"),
      autoFocus: ({ prop }) => !!prop("autoFocus"),
      addOnBlur: ({ prop }) => prop("blurBehavior") === "add",
      clearOnBlur: ({ prop }) => prop("blurBehavior") === "clear",
      addOnPaste: ({ prop }) => !!prop("addOnPaste"),
      isTagEditable: ({ prop }) => !!prop("editable"),
      isCaretAtStart: ({ scope }) => isCaretAtStart(dom.getInputEl(scope)),
    },

    effects: {
      trackInteractOutside({ scope, prop, send }) {
        return trackInteractOutside(dom.getInputEl(scope), {
          exclude(target) {
            const itemEls = dom.getItemEls(scope)
            return itemEls.some((el) => contains(el, target))
          },
          onInteractOutside(details) {
            prop("onInteractOutside")?.(details)
            if (details.defaultPrevented) return
            send({ type: "INTERACT_OUTSIDE", src: "input-blur" })
          },
        })
      },
      warnOnMissingHiddenInputs({ context, prop, scope }) {
        const frame = AnimationFrame.create()
        frame.request(() => dom.warnOnMissingHiddenInputs(scope, prop("name"), context.get("value")))
        return () => frame.cancel()
      },
      trackFormControlState({ context, send, scope }) {
        return trackFormControl(dom.getHiddenInputEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            const value = context.initial("value")
            send({ type: "VALUE.SET", value, src: "form-reset" })
          },
        })
      },
      autoResize({ context, prop, scope }) {
        let fn_cleanup: VoidFunction | undefined
        let cancelled = false

        queueMicrotask(() => {
          if (cancelled) return
          const editedTagValue = context.get("editedTagValue")
          const editedTagIndex = context.get("editedTagIndex")
          if (!editedTagValue || editedTagIndex == null || !prop("editable")) return
          const inputEl = dom.getTagInputEl(scope, {
            value: editedTagValue,
            index: editedTagIndex,
          })
          fn_cleanup = autoResizeInput(inputEl)
        })

        return () => {
          cancelled = true
          fn_cleanup?.()
        }
      },
      trackLiveRegion({ scope, refs }) {
        const liveRegion = createLiveRegion({
          level: "assertive",
          document: scope.getDoc(),
        })
        refs.set("liveRegion", liveRegion)
        return () => liveRegion.destroy()
      },
    },

    actions: {
      checkHiddenInputs({ context, prop, scope, refs }) {
        refs.get("warnFrame").request(() => {
          dom.warnOnMissingHiddenInputs(scope, prop("name"), context.get("value"))
        })
      },
      raiseCommitEvent({ send, event }) {
        send({ type: "INPUT.COMMIT", src: event.src })
      },
      raiseInputBlurEvent({ send, event }) {
        send({ type: "INPUT.BLUR", id: event.id, src: "input-blur" })
      },
      dispatchChangeEvent({ scope, computed }) {
        queueMicrotask(() => {
          dom.dispatchInputEvent(scope, computed("valueAsString"))
        })
      },
      highlightNextTag({ context, scope, refs }) {
        const highlightedTagId = context.get("highlightedTagId")
        if (highlightedTagId == null) return
        const next = dom.getNextEl(scope, highlightedTagId)
        setHighlight({ context, refs }, next?.id ?? null, "keyboard")
      },
      highlightFirstTag({ context, scope, refs }) {
        refs.get("highlightFrame").request(() => {
          const first = dom.getFirstEl(scope)
          setHighlight({ context, refs }, first?.id ?? null, "keyboard")
        })
      },
      highlightLastTag({ context, scope, refs }) {
        const last = dom.getLastEl(scope)
        setHighlight({ context, refs }, last?.id ?? null, "keyboard")
      },
      highlightPrevTag({ context, scope, refs }) {
        const highlightedTagId = context.get("highlightedTagId")
        if (highlightedTagId == null) return
        const prev = dom.getPrevEl(scope, highlightedTagId)
        setHighlight({ context, refs }, prev?.id ?? null, "keyboard")
      },
      highlightTag({ context, event, refs }) {
        setHighlight({ context, refs }, event.id, "pointer")
      },
      highlightTagAtIndex({ context, scope, refs }) {
        refs.get("highlightFrame").request(() => {
          const idx = context.get("editedTagIndex")
          if (idx == null) return

          const tagEl = dom.getTagElAtIndex(scope, idx)
          if (tagEl == null) return

          setHighlight({ context, refs }, tagEl.id, "keyboard")
          context.set("editedTagIndex", null)
        })
      },
      removeValue({ context, event, refs }) {
        if (!context.get("value").includes(event.value)) return

        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "remove", value: event.value },
        })

        context.set("value", (prev) => prev.filter((value) => value !== event.value))
      },
      removeTag({ context, scope, event, refs }) {
        const index = dom.getIndexOfId(scope, event.id)
        const value = context.get("value")[index]

        // log
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "remove", value },
        })

        context.set("value", (prev) => prev.filter((_, i) => i !== index))
      },

      removeHighlightedTag({ context, scope, refs }) {
        const highlightedTagId = context.get("highlightedTagId")
        if (highlightedTagId == null) return

        const index = dom.getIndexOfId(scope, highlightedTagId)
        context.set("editedTagIndex", index)

        const value = context.get("value")
        // log
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "remove", value: value[index] },
        })

        context.set("value", (prev) => prev.filter((_, i) => i !== index))
      },

      setEditedTag({ context, event, scope }) {
        const highlightedTagId = context.get("highlightedTagId")
        const editedTagId = event.id ?? highlightedTagId
        context.set("editedTagId", editedTagId)

        const index = dom.getIndexOfId(scope, editedTagId)
        const valueAtIndex = context.get("value")[index]

        context.set("editedTagIndex", index)
        context.set("editedTagValue", valueAtIndex)
      },
      clearEditedTag({ context }) {
        context.set("editedTagId", null)
      },
      clearEditedTagValue({ context }) {
        context.set("editedTagValue", "")
      },
      setEditedTagValue({ context, event }) {
        context.set("editedTagValue", event.value)
      },
      commitEditedTag({ context, scope, refs, prop }) {
        const editedTagId = context.get("editedTagId")
        if (!editedTagId) return

        const index = dom.getIndexOfId(scope, editedTagId)
        const value = context.get("value")
        const tag = prop("normalizeValue")(context.get("editedTagValue"))
        if (tag === value[index]) return

        const otherTags = value.filter((_, i) => i !== index)
        const rejection = getTagRejection(tag, otherTags, {
          allowDuplicates: prop("allowDuplicates"),
          validate: prop("validate"),
        })
        if (rejection) {
          prop("onValueInvalid")?.({ reason: rejection, values: [tag] })
          return
        }

        context.set("value", (prev) => {
          const nextValue = prev.slice()
          nextValue[index] = tag
          return nextValue
        })

        // log
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "update", value: tag },
        })
      },

      focusEditedTagInput({ context, scope, refs }) {
        refs.get("editInputFrame").request(() => {
          const editedTagId = context.get("editedTagId")
          if (!editedTagId) return
          const editTagInputEl = dom.getEditInputEl(scope, editedTagId)
          editTagInputEl?.select()
        })
      },

      setInputValue({ context, event }) {
        context.set("inputValue", event.value)
      },

      clearHighlightedTag({ context }) {
        context.set("highlightedTagId", null)
      },

      focusInput({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]
        refs.get("focusInputFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getInputEl(scope)?.focus()
        })
      },

      cancelHighlight({ refs }) {
        refs.get("highlightFrame").cancel()
      },

      cancelFocusInput({ refs }) {
        refs.get("focusInputFrame").cancel()
      },

      cancelFrames({ refs }) {
        refs.get("highlightFrame").cancel()
        refs.get("focusInputFrame").cancel()
        refs.get("pasteFrame").cancel()
        refs.get("warnFrame").cancel()
        refs.get("editInputFrame").cancel()
      },

      clearInputValue({ context }) {
        context.set("inputValue", "")
      },

      syncInputElement({ context, scope }) {
        const inputEl = dom.getInputEl(scope)
        if (!inputEl) return
        setElementValue(inputEl, context.get("inputValue"))
      },

      // A controlled value can refuse the edit: put the input back to what the owner kept
      syncInputValue({ context, event, scope }) {
        const inputEl = dom.getInputEl(scope)
        const caret = inputEl?.selectionStart ?? event.value.length
        // Not a frame: the owner has answered by now, and the next key must land on the restored text
        queueMicrotask(() => {
          const value = context.get("inputValue")
          if (!inputEl || value === event.value) return
          if (inputEl.value !== event.value && inputEl.value !== value) return
          setElementValue(inputEl, value)
          restoreCursor(inputEl, { value: event.value, start: caret, end: caret })
        })
      },

      syncEditedTagInputValue({ context, event, scope }) {
        const id = context.get("editedTagId") || context.get("highlightedTagId") || event.id
        if (id == null) return
        const editTagInputEl = dom.getEditInputEl(scope, id)
        if (!editTagInputEl) return
        setElementValue(editTagInputEl, context.get("editedTagValue"))
      },

      addTag({ context, event, computed, prop, refs }) {
        const inputValue = event.value ?? computed("normalizedInputValue")
        const value = context.get("value")
        const rejection = getTagRejection(inputValue, value, {
          allowDuplicates: prop("allowDuplicates"),
          validate: prop("validate"),
        })

        if (rejection) {
          prop("onValueInvalid")?.({ reason: rejection, values: [inputValue] })
          return
        }

        context.set("value", value.concat(inputValue))
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "add", value: inputValue },
        })
      },

      addTagFromPaste({ context, computed, prop, refs }) {
        refs.get("pasteFrame").request(() => {
          const pasted = computed("normalizedInputValue")
          const delimiter = prop("delimiter")
          const tags = delimiter ? pasted.split(delimiter).map(prop("normalizeValue")) : [pasted]

          const { value, added, invalid, duplicates } = getPastedTags(tags, {
            value: context.get("value"),
            max: prop("max"),
            allowOverflow: prop("allowOverflow"),
            allowDuplicates: prop("allowDuplicates"),
            validate: prop("validate"),
          })

          if (added.length) {
            refs.set("pasteReason", "paste")
            context.set("value", value)
            const prevLog = refs.get("log")
            refs.set("log", {
              prev: prevLog.current,
              current: { type: "paste", values: added },
            })
            context.set("inputValue", "")
            refs.set("pasteReason", undefined)
          }

          if (invalid.length) {
            prop("onValueInvalid")?.({ reason: "invalid-tag", values: invalid })
          }

          if (duplicates.length) {
            prop("onValueInvalid")?.({ reason: "duplicate", values: duplicates })
          }
        })
      },

      clearTags({ context, refs }) {
        context.set("value", [])
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "clear" },
        })
      },

      setValue({ context, event }) {
        context.set("value", event.value)
      },

      invokeOnOverflow({ prop, computed }) {
        if (computed("isOverflowing")) {
          prop("onValueInvalid")?.({ reason: "range-overflow" })
        }
      },

      clearLog({ refs }) {
        const log = refs.get("log")
        log.prev = log.current = null
      },

      logHighlightedTag({ refs, context, scope }) {
        const highlightedTagId = context.get("highlightedTagId")
        const log = refs.get("log")

        if (highlightedTagId == null || !log.current) return
        const index = dom.getIndexOfId(scope, highlightedTagId)
        const value = context.get("value")[index]

        // log
        const prevLog = refs.get("log")
        refs.set("log", {
          prev: prevLog.current,
          current: { type: "select", value },
        })
      },

      // queue logs with screen reader and get it announced
      announceLog({ refs, prop }) {
        const liveRegion = refs.get("liveRegion")
        const translations = mergeWithDefault(defaultTranslations, prop("translations"))

        const log = refs.get("log")
        if (!log.current || liveRegion == null) return

        const region = liveRegion
        const { current, prev } = log
        let msg: string | undefined

        switch (current.type) {
          case "add":
            msg = translations.tagAdded(current.value)
            break
          case "remove":
            msg = translations.tagRemoved(current.value)
            break
          case "update":
            msg = translations.tagUpdated(current.value)
            break
          case "paste":
            msg = translations.tagsPasted(current.values)
            break
          case "select":
            msg = translations.tagSelected(current.value)
            if (prev?.type === "remove") {
              msg = `${translations.tagRemoved(prev.value)}. ${msg}`
            } else if (prev?.type === "update") {
              msg = `${translations.tagUpdated(prev.value)}. ${msg}`
            }
            break
          case "clear":
            msg = translations.noTagsSelected
            break
          default:
            break
        }

        if (msg) region.announce(msg)
      },
    },
  },
})

/** Moves the highlight and records why, for `onHighlightChange` */
function setHighlight(
  { context, refs }: Pick<Params<TagsInputSchema>, "context" | "refs">,
  id: string | null,
  reason: HighlightChangeReason,
) {
  refs.set("highlightReason", reason)
  context.set("highlightedTagId", id)
  refs.set("highlightReason", undefined)
}
