import { parseColor, type Color } from "@zag-js/color-utils"
import { createGuards, createMachine, type Params, type Scope } from "@zag-js/core"
import { trackDismissableElement } from "@zag-js/dismissable"
import {
  AnimationFrame,
  disableTextSelection,
  dispatchInputValueEvent,
  getInitialFocus,
  isFocusOutside,
  raf,
  returnFocusTo,
  setElementValue,
  trackFormControl,
  trackPointerMove,
  trackRenderedParts,
} from "@zag-js/dom-query"
import { getPlacement, type Placement } from "@zag-js/popper"
import type { Orientation } from "@zag-js/types"
import { tryCatch } from "@zag-js/utils"
import * as dom from "./color-picker.dom"
import { parse } from "./color-picker.parse"
import type { ColorFormat, ColorPickerSchema, ExtendedColorChannel } from "./color-picker.types"
import { getAreaFormat, getChannelColor, getChannelValue } from "./utils/get-channel-input-value"
import { isStoredAs } from "./utils/is-stored-as"
import { prefixHex } from "./utils/is-valid-hex"

const { and } = createGuards<ColorPickerSchema>()

const hashObject = (obj: Record<string, number>): string => {
  let hash = ""
  for (const key in obj) hash += `${key}:${obj[key] ?? ""};`
  return hash
}

const DEFAULT_COLOR = parse("#000000")

export const machine = createMachine<ColorPickerSchema>({
  props({ props }) {
    const color = props.value ?? props.defaultValue ?? DEFAULT_COLOR
    return {
      dir: "ltr",
      defaultValue: DEFAULT_COLOR,
      defaultFormat: color.getFormat(),
      openAutoFocus: true,
      ...props,
      positioning: {
        placement: "bottom",
        ...props.positioning,
      },
    }
  },

  refs() {
    return {
      focusFrame: AnimationFrame.create(),
    }
  },

  exit: ["cancelFocusFrame"],

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen") || prop("inline")
    return open ? "open" : "idle"
  },

  context({ prop, bindable, getContext }) {
    return {
      value: bindable<Color>(() => ({
        defaultValue: prop("defaultValue").toFormat(prop("format") ?? prop("defaultFormat")),
        value: prop("value")?.toFormat(prop("format") ?? prop("defaultFormat")),
        isEqual(a, b) {
          return b != null && a.isEqual(b)
        },
        hash(a) {
          return hashObject(a.toJSON())
        },
        onChange(value) {
          const ctx = getContext()
          const format = ctx.get("format")
          // Pass value as-is to preserve channel info (e.g., HSB saturation at black)
          // valueAsString is converted to the desired format for display
          prop("onValueChange")?.({ value, valueAsString: value.toString(format) })
        },
      })),
      format: bindable<ColorFormat>(() => ({
        defaultValue: prop("defaultFormat"),
        value: prop("format"),
        onChange(format) {
          prop("onFormatChange")?.({ format })
        },
      })),
      lastEdit: bindable<ColorPickerSchema["context"]["lastEdit"]>(() => ({ defaultValue: null })),
      activeId: bindable<string | null>(() => ({ defaultValue: null })),
      activeChannel: bindable<any>(() => ({ defaultValue: null })),
      activeOrientation: bindable<Orientation | null>(() => ({ defaultValue: null })),
      fieldsetDisabled: bindable<boolean>(() => ({ defaultValue: false })),
      rendered: bindable<{ label: boolean }>(() => ({ defaultValue: { label: true } })),
      restoreFocus: bindable<boolean>(() => ({ defaultValue: true })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
    }
  },

  computed: {
    rtl: ({ prop }) => prop("dir") === "rtl",
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    interactive: ({ prop }) => !(prop("disabled") || prop("readOnly")),
    valueAsString: ({ context }) => context.get("value").toString(context.get("format")),
    // RGB can't hold every hue, so prefer the last edit while the value still matches it
    editingColor: ({ context }) => {
      const value = context.get("value")
      const lastEdit = context.get("lastEdit")
      return lastEdit && isStoredAs(lastEdit, value) ? lastEdit : value
    },
    areaValue: ({ context, computed }) => {
      return computed("editingColor").toFormat(getAreaFormat(context.get("format")))
    },
  },

  effects: ["trackFormControl", "trackRenderedElements"],

  watch({ prop, context, computed, action, track }) {
    track([() => context.hash("value"), () => hashObject(computed("editingColor").toJSON())], () => {
      action(["syncInputElements"])
    })

    track([() => context.hash("value")], () => {
      action(["dispatchChangeEvent"])
    })

    track([() => context.get("format")], () => {
      action(["syncFormatSelectElement", "syncValueWithFormat"])
    })

    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "FORMAT.SET": {
      actions: ["setFormat"],
    },
    "CHANNEL_INPUT.CHANGE": {
      actions: ["setChannelColorFromInput"],
    },
    "EYEDROPPER.CLICK": {
      actions: ["openEyeDropper"],
    },
    "SWATCH_TRIGGER.CLICK": {
      actions: ["setValue"],
    },
  },

  states: {
    idle: {
      tags: ["closed"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["setInitialFocus"],
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setInitialFocus"],
          },
        ],
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setInitialFocus"],
          },
        ],
        "CHANNEL_INPUT.FOCUS": {
          target: "focused",
          actions: ["setActiveChannel"],
        },
      },
    },

    focused: {
      id: "color-picker-focused",
      tags: ["closed", "focused"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
          actions: ["setInitialFocus"],
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setInitialFocus"],
          },
        ],
        "TRIGGER.CLICK": [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["invokeOnOpen", "setInitialFocus"],
          },
        ],
        "CHANNEL_INPUT.FOCUS": {
          actions: ["setActiveChannel"],
        },
        "CHANNEL_INPUT.BLUR": {
          target: "idle",
          actions: ["setChannelColorFromInput"],
        },
        "TRIGGER.BLUR": {
          target: "idle",
        },
      },
    },

    open: {
      tags: ["open"],
      effects: ["trackPositioning", "trackDismissableElement"],
      initial: "idle",
      on: {
        "CONTROLLED.CLOSE": [
          {
            guard: "shouldRestoreFocus",
            target: "focused",
            actions: ["setReturnFocus"],
          },
          {
            target: "idle",
          },
        ],
        INTERACT_OUTSIDE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            guard: "shouldRestoreFocus",
            target: "focused",
            actions: ["invokeOnClose", "setReturnFocus"],
          },
          {
            target: "idle",
            actions: ["invokeOnClose"],
          },
        ],
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "idle",
            actions: ["invokeOnClose"],
          },
        ],
      },
      states: {
        idle: {
          on: {
            "TRIGGER.CLICK": [
              {
                guard: "isOpenControlled",
                actions: ["invokeOnClose"],
              },
              {
                target: "#color-picker-focused",
                actions: ["invokeOnClose"],
              },
            ],
            "AREA.POINTER_DOWN": {
              target: "dragging",
              actions: ["setActiveChannel", "setAreaColorFromPoint", "focusAreaThumb"],
            },
            "AREA.FOCUS": {
              actions: ["setActiveChannel"],
            },
            "CHANNEL_SLIDER.POINTER_DOWN": {
              target: "dragging",
              actions: ["setActiveChannel", "setChannelColorFromPoint", "focusChannelThumb"],
            },
            "CHANNEL_SLIDER.FOCUS": {
              actions: ["setActiveChannel"],
            },
            "AREA.ARROW_LEFT": {
              actions: ["decrementAreaXChannel"],
            },
            "AREA.ARROW_RIGHT": {
              actions: ["incrementAreaXChannel"],
            },
            "AREA.ARROW_UP": {
              actions: ["incrementAreaYChannel"],
            },
            "AREA.ARROW_DOWN": {
              actions: ["decrementAreaYChannel"],
            },
            "AREA.PAGE_UP": {
              actions: ["incrementAreaXChannel"],
            },
            "AREA.PAGE_DOWN": {
              actions: ["decrementAreaXChannel"],
            },
            "CHANNEL_SLIDER.ARROW_LEFT": {
              actions: ["decrementChannel"],
            },
            "CHANNEL_SLIDER.ARROW_RIGHT": {
              actions: ["incrementChannel"],
            },
            "CHANNEL_SLIDER.ARROW_UP": {
              actions: ["incrementChannel"],
            },
            "CHANNEL_SLIDER.ARROW_DOWN": {
              actions: ["decrementChannel"],
            },
            "CHANNEL_SLIDER.PAGE_UP": {
              actions: ["incrementChannel"],
            },
            "CHANNEL_SLIDER.PAGE_DOWN": {
              actions: ["decrementChannel"],
            },
            "CHANNEL_SLIDER.HOME": {
              actions: ["setChannelToMin"],
            },
            "CHANNEL_SLIDER.END": {
              actions: ["setChannelToMax"],
            },
            "CHANNEL_INPUT.BLUR": {
              actions: ["setChannelColorFromInput"],
            },
            "SWATCH_TRIGGER.CLICK": [
              {
                guard: and("isOpenControlled", "closeOnSelect"),
                actions: ["setValue", "invokeOnClose"],
              },
              {
                guard: "closeOnSelect",
                target: "focused",
                actions: ["setValue", "invokeOnClose", "setReturnFocus"],
              },
              {
                actions: ["setValue"],
              },
            ],
          },
        },
        dragging: {
          tags: ["dragging"],
          exit: ["clearActiveChannel"],
          effects: ["trackPointerMove", "disableTextSelection"],
          on: {
            "AREA.POINTER_MOVE": {
              actions: ["setAreaColorFromPoint", "focusAreaThumb"],
            },
            "AREA.POINTER_UP": {
              target: "idle",
              actions: ["invokeOnChangeEnd"],
            },
            "CHANNEL_SLIDER.POINTER_MOVE": {
              actions: ["setChannelColorFromPoint", "focusChannelThumb"],
            },
            "CHANNEL_SLIDER.POINTER_UP": {
              target: "idle",
              actions: ["invokeOnChangeEnd"],
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      closeOnSelect: ({ prop }) => !!prop("closeOnSelect"),
      isOpenControlled: ({ prop }) => prop("open") != null || !!prop("inline"),
      shouldRestoreFocus: ({ context }) => !!context.get("restoreFocus"),
    },
    effects: {
      trackRenderedElements({ context, scope }) {
        return trackRenderedParts({
          getContainerEl: () => dom.getRootEl(scope),
          getRootNode: () => scope.getRootNode(),
          parts: { label: () => dom.getLabelEl(scope) },
          onChange: (rendered) => context.set("rendered", rendered),
        })
      },
      trackPositioning({ context, prop, scope }) {
        if (prop("inline")) return

        if (!context.get("currentPlacement")) {
          context.set("currentPlacement", prop("positioning")?.placement)
        }

        const anchorEl = dom.getTriggerEl(scope)
        const getPositionerEl = () => dom.getPositionerEl(scope)
        return getPlacement(anchorEl, getPositionerEl, {
          ...prop("positioning"),
          defer: true,
          onComplete(data) {
            context.set("currentPlacement", data.placement)
          },
        })
      },
      trackDismissableElement({ context, scope, prop, send }) {
        if (prop("inline")) return

        const getContentEl = () => dom.getContentEl(scope)
        return trackDismissableElement(getContentEl, {
          type: "popover",
          exclude: dom.getTriggerEl(scope),
          defer: true,
          getRootNode: scope.getRootNode,
          layerStyleTargets: [() => dom.getPositionerEl(scope)],
          onInteractOutside(event) {
            prop("onInteractOutside")?.(event)
            if (event.defaultPrevented) return
            context.set("restoreFocus", !(event.detail.focusable || event.detail.contextmenu))
          },
          onPointerDownOutside: prop("onPointerDownOutside"),
          onFocusOutside: prop("onFocusOutside"),
          onDismiss(event) {
            send({ type: "INTERACT_OUTSIDE", focusVisible: event?.type === "keydown" })
          },
        })
      },
      trackFormControl({ context, scope, send }) {
        const inputEl = dom.getHiddenInputEl(scope)
        return trackFormControl(inputEl, {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form.reset" })
          },
        })
      },
      trackPointerMove({ context, scope, event, send }) {
        return trackPointerMove(scope.getDoc(), {
          onPointerMove({ point }) {
            const type = context.get("activeId") === "area" ? "AREA.POINTER_MOVE" : "CHANNEL_SLIDER.POINTER_MOVE"
            send({ type, point, format: event.format, orientation: context.get("activeOrientation") ?? undefined })
          },
          onPointerUp() {
            const type = context.get("activeId") === "area" ? "AREA.POINTER_UP" : "CHANNEL_SLIDER.POINTER_UP"
            send({ type })
          },
        })
      },
      disableTextSelection({ scope }) {
        return disableTextSelection({
          doc: scope.getDoc(),
          target: dom.getContentEl(scope),
        })
      },
    },
    actions: {
      openEyeDropper({ scope, context, prop }) {
        const win = scope.getWin()
        const isSupported = "EyeDropper" in win
        if (!isSupported) return
        const picker = new win.EyeDropper()
        picker
          .open()
          .then(({ sRGBHex }) => {
            return setColor(context, parseColor(sRGBHex) as Color)
          })
          .then((value) => {
            prop("onValueChangeEnd")?.({
              value,
              valueAsString: value.toString(context.get("format")),
            })
          })
          .catch(() => void 0)
      },
      setActiveChannel({ context, event }) {
        context.set("activeId", event.id)
        if (event.channel) context.set("activeChannel", event.channel)
        if (event.orientation) context.set("activeOrientation", event.orientation)
      },
      clearActiveChannel({ context }) {
        context.set("activeChannel", null)
        context.set("activeId", null)
        context.set("activeOrientation", null)
      },
      setAreaColorFromPoint(params) {
        const { context, event, scope, prop } = params
        const { xChannel, yChannel } = event.channel || context.get("activeChannel")

        const percent = dom.getAreaValueFromPoint(scope, event.point, prop("dir"))
        if (!percent) return

        editColor(params, (color) =>
          color
            .withChannelValue(xChannel, color.getChannelPercentValue(xChannel, percent.x))
            .withChannelValue(yChannel, color.getChannelPercentValue(yChannel, 1 - percent.y)),
        )
      },
      setChannelColorFromPoint(params) {
        const { context, event, scope, prop } = params
        const channel = event.channel || context.get("activeId")

        const percent = dom.getChannelSliderValueFromPoint(scope, event.point, channel, prop("dir"))
        if (!percent) return

        const orientation = event.orientation || context.get("activeOrientation") || "horizontal"
        const channelPercent = orientation === "horizontal" ? percent.x : percent.y

        editColor(params, (color) =>
          color.withChannelValue(channel, color.getChannelPercentValue(channel, channelPercent)),
        )
      },
      setValue({ context, event }) {
        if (event.edited) setEditedColor(context, event.value)
        else setColor(context, event.value)
      },
      setFormat({ context, event }) {
        context.set("format", event.format)
      },
      dispatchChangeEvent({ scope, computed }) {
        dispatchInputValueEvent(dom.getHiddenInputEl(scope), { value: computed("valueAsString") })
      },
      syncInputElements({ context, computed, scope }) {
        syncChannelInputs({
          scope,
          value: context.get("value"),
          color: computed("editingColor"),
          format: context.get("format"),
        })
      },
      invokeOnChangeEnd({ context, prop, computed }) {
        prop("onValueChangeEnd")?.({
          value: context.get("value"),
          valueAsString: computed("valueAsString"),
        })
      },
      setChannelColorFromInput({ context, computed, event, scope, prop }) {
        const { channel, isTextField, value } = event

        const format = context.get("format")
        const currentValue = context.get("value")
        const currentAlpha = currentValue.getChannelValue("alpha")
        const editingColor = computed("editingColor")

        // The color before the edit
        let current = editingColor
        let color: Color

        if (channel === "alpha") {
          const valueAsNumber = parseFloat(value)
          color = editingColor.withChannelValue("alpha", Number.isNaN(valueAsNumber) ? currentAlpha : valueAsNumber)
        } else if (isTextField) {
          color = tryCatch(
            () => {
              const parseValue = channel === "hex" ? prefixHex(value) : value
              return parse(parseValue).withChannelValue("alpha", currentAlpha)
            },
            () => currentValue,
          )

          // The text can be a rounded copy of the edited color, so keep the exact one when it still matches
          if (color.toFormat(format).isEqual(currentValue.toFormat(format))) color = editingColor
        } else {
          current = getChannelColor(editingColor.toFormat(format), channel)
          color = current.withChannelValue(channel, Number.isNaN(value) ? current.getChannelValue(channel) : value)
        }

        const set = isTextField && channel !== "alpha" ? setColor : setEditedColor
        const nextValue = color.isEqual(current) ? currentValue : set(context, color)

        // The value may not change (e.g. typing "red" over #FF0000), so rewrite the inputs here too
        syncChannelInputs({ scope, value: nextValue, color, format })

        prop("onValueChangeEnd")?.({ value: nextValue, valueAsString: nextValue.toString(format) })
      },
      incrementChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.incrementChannel(channel, step))
      },
      decrementChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.decrementChannel(channel, step))
      },
      incrementAreaXChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.incrementChannel(channel.xChannel, step))
      },
      decrementAreaXChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.decrementChannel(channel.xChannel, step))
      },
      incrementAreaYChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.incrementChannel(channel.yChannel, step))
      },
      decrementAreaYChannel(params) {
        const { channel, step } = params.event
        editColor(params, (color) => color.decrementChannel(channel.yChannel, step))
      },
      setChannelToMax(params) {
        const { channel } = params.event
        editColor(params, (color) => color.withChannelValue(channel, color.getChannelRange(channel).maxValue))
      },
      setChannelToMin(params) {
        const { channel } = params.event
        editColor(params, (color) => color.withChannelValue(channel, color.getChannelRange(channel).minValue))
      },
      focusAreaThumb({ scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getAreaThumbEl(scope)?.focus({ preventScroll: true })
        }, scope.getWin())
      },
      focusChannelThumb({ event, scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          dom.getChannelSliderThumbEl(scope, event.channel)?.focus({ preventScroll: true })
        }, scope.getWin())
      },
      setInitialFocus({ prop, scope, refs }) {
        if (!prop("openAutoFocus")) return
        refs.get("focusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            getInitialEl: prop("initialFocusEl"),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        }, scope.getWin())
      },
      setReturnFocus({ scope, event, refs }) {
        const contentEl = dom.getContentEl(scope)
        const focusOptions = getReturnFocusOptions(event)
        refs.get("focusFrame").request(() => {
          // Keep focus that moved elsewhere (e.g. from `onValueChange`)
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          returnFocusTo(dom.getTriggerEl(scope), focusOptions)
        }, scope.getWin())
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      syncFormatSelectElement({ context, scope }) {
        syncFormatSelect(scope, context.get("format"))
      },
      syncValueWithFormat({ context }) {
        const value = context.get("value")
        const newValue = value.toFormat(context.get("format"))
        if (newValue.isEqual(value)) return
        context.set("value", newValue)
      },
      invokeOnOpen({ prop, context }) {
        if (prop("inline")) return
        prop("onOpenChange")?.({ open: true, value: context.get("value") })
      },
      invokeOnClose({ prop, context }) {
        if (prop("inline")) return
        prop("onOpenChange")?.({ open: false, value: context.get("value") })
      },
      toggleVisibility({ prop, event, send }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

type EditParams = Pick<Params<ColorPickerSchema>, "context" | "computed" | "event">

/** Edits the color in the slider's own format, so every channel it shows can change */
function editColor({ context, computed, event }: EditParams, edit: (color: Color) => Color) {
  const current = event.format ? computed("editingColor").toFormat(event.format) : computed("areaValue")
  setEditedColor(context, edit(current))
}

/** Sets the value in the picker's format, and remembers the exact color for the next edit */
function setColor(context: EditParams["context"], color: Color): Color {
  const value = color.toFormat(context.get("format"))
  context.set("lastEdit", color)
  context.set("value", value)
  return value
}

/** Sets the exact color of an edit, since the picker's format can lose its hue, like RGB on a gray */
function setEditedColor(context: EditParams["context"], color: Color): Color {
  context.set("lastEdit", color)
  context.set("value", color)
  return color
}

interface SyncChannelInputsOptions {
  scope: Scope
  value: Color
  color: Color
  format: ColorFormat
}

function syncChannelInputs(options: SyncChannelInputsOptions) {
  const { scope, value, color, format } = options
  const channelInputEls = dom.getChannelInputEls(scope)
  raf(() => {
    channelInputEls.forEach((inputEl) => {
      const channel = inputEl.dataset.channel as ExtendedColorChannel | null
      setElementValue(inputEl, getChannelValue({ value, color, channel, format }))
    })
  }, scope.getWin())
}

function syncFormatSelect(scope: Scope, format: ColorFormat) {
  const selectEl = dom.getFormatSelectEl(scope)
  if (!selectEl) return
  raf(() => setElementValue(selectEl, format), scope.getWin())
}

// Show the focus ring when closed from the keyboard; leave it to the browser otherwise
function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible ? { preventScroll: true, focusVisible: true } : { preventScroll: true }
}
