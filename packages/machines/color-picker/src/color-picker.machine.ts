import { isHuePowerless, parseColor, prefixHex, toGamut, withHueOf, type Color } from "@zag-js/utils/color"
import { createGuards, createMachine, type Params, type Transition, type TransitionMap } from "@zag-js/core"
import { isDismissedFromOutside, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { trackPopup } from "@zag-js/dom-query/popup"
import { AnimationFrame, contains, isFocusOutside } from "@zag-js/dom-query"
import { getInitialFocus } from "@zag-js/dom-query/tabbable"
import { disableTextSelection } from "@zag-js/dom-query/drag"
import { dispatchInputValueEvent, setElementValue, trackFormControl } from "@zag-js/dom-query/form"
import { trackDrag } from "@zag-js/dom-query/drag"
import { trackRenderedParts } from "@zag-js/dom-query/observe"
import { getPlacement, type Placement } from "@zag-js/popper"
import type { Orientation } from "@zag-js/types"
import { tryCatch } from "@zag-js/utils/functions"
import * as dom from "./color-picker.dom"
import { parse } from "./color-picker.parse"
import type {
  ColorChannel,
  ColorFormat,
  ColorPickerSchema,
  ExtendedColorChannel,
  FormatChangeReason,
  OpenChangeReason,
  Platform,
  ValueChangeReason,
} from "./color-picker.types"
import {
  fromAreaColor,
  getAreaColor,
  getAreaHueColor,
  getChannelValue,
  getEditableColor,
  getHueFormat,
  getSliderColor,
  hasHue,
  sharesAreaHue,
  type AreaMemory,
} from "./color-picker.utils"

const { and } = createGuards<ColorPickerSchema>()

const hashObject = (obj: Record<string, number>): string => {
  let hash = ""
  for (const key in obj) hash += `${key}:${obj[key] ?? ""};`
  return hash
}

const DEFAULT_COLOR = parse("#000000")

const OPEN: Transition<ColorPickerSchema>[] = [
  { guard: "isOpenControlled", actions: ["invokeOnOpen"] },
  { target: "open", actions: ["invokeOnOpen", "setInitialFocus"] },
]

const OPEN_ON: TransitionMap<ColorPickerSchema> = {
  "CONTROLLED.OPEN": { target: "open", actions: ["setInitialFocus"] },
  OPEN,
  "TRIGGER.CLICK": OPEN,
}

export const machine = createMachine<ColorPickerSchema>({
  props({ props }) {
    const color = props.value ?? props.defaultValue ?? DEFAULT_COLOR
    return {
      dir: "ltr",
      locale: "en-US",
      modal: false,
      defaultValue: DEFAULT_COLOR,
      defaultFormat: color.getFormat(),
      ...props,
      disabled: props.disabled || props.field?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
      positioning: {
        placement: "bottom",
        ...props.positioning,
      },
    }
  },

  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen") || prop("inline")
    return open ? "open" : "idle"
  },

  refs() {
    return {
      valueReason: undefined,
      focusFrame: AnimationFrame.create(),
      inputSyncFrame: AnimationFrame.create(),
      formatSyncFrame: AnimationFrame.create(),
      channelDraft: null,
      nextValue: null,
    }
  },

  context({ prop, bindable, getContext, getEvent, getRefs }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      value: bindable<Color>(() => ({
        defaultValue: fitGamut(prop, prop("defaultValue").toFormat(prop("format") ?? prop("defaultFormat"))),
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
          const reason = getRefs().get("valueReason") ?? getValueChangeReason(getEvent())
          prop("onValueChange")?.({ value, valueAsString: value.toString(format), reason })
        },
      })),
      format: bindable<ColorFormat>(() => ({
        defaultValue: prop("defaultFormat"),
        value: prop("format"),
        onChange(format) {
          const reason = getEvent().src as FormatChangeReason | undefined
          prop("onFormatChange")?.({ format, reason })
        },
      })),
      activeId: bindable<string | null>(() => ({ defaultValue: null })),
      activeChannel: bindable<any>(() => ({ defaultValue: null })),
      activeOrientation: bindable<Orientation | null>(() => ({ defaultValue: null })),
      areaColor: bindable<AreaMemory | null>(() => ({ defaultValue: null })),
      areaDragPosition: bindable<{ x: number; y: number } | null>(() => ({ defaultValue: null })),
      sliderDragPercent: bindable<number | null>(() => ({ defaultValue: null })),
      fieldsetDisabled: bindable<boolean>(() => ({ defaultValue: false })),
      rendered: bindable<{ label: boolean }>(() => ({ defaultValue: { label: true } })),
      restoreFocus: bindable<boolean>(() => ({ defaultValue: true })),
      platform: bindable<Platform>(() => ({ defaultValue: { supportsEyeDropper: false } })),
      currentPlacement: bindable<Placement | undefined>(() => ({
        defaultValue: undefined,
      })),
    }
  },

  computed: {
    rtl: ({ prop }) => prop("dir") === "rtl",
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    interactive: ({ prop, computed }) => !(computed("disabled") || prop("readOnly")),
    valueAsString: ({ context }) => context.get("value").toString(context.get("format")),
    areaValue: ({ context }) => {
      const value = context.get("value")
      const format = context.get("format")
      return getAreaColor(value, format, context.get("areaColor"))
    },
  },

  effects: ["trackFormControl", "detectPlatform", "trackRenderedElements"],

  entry: ["syncFormatSelectElement", "syncAreaColor"],

  exit: ["cancelFrames"],

  watch({ prop, context, action, track, computed, send }) {
    track([() => computed("disabled"), () => prop("readOnly")], () => {
      if (!computed("disabled") && !prop("readOnly")) return
      const src = context.get("activeId") === "area" ? "area-drag" : "channel-drag"
      send({ type: "POINTER_UP", src })
    })

    track([() => context.hash("value")], () => {
      action(["syncAreaColor", "syncInputElements", "dispatchChangeEvent"])
    })

    // The hue can move without changing the value, like on a gray
    track([() => hashObject(computed("areaValue").toJSON())], () => {
      action(["syncInputElements"])
    })

    track([() => context.get("format")], () => {
      action(["syncFormatSelectElement", "syncValueWithFormat", "syncAreaColor"])
    })

    track([() => prop("open")], () => {
      action(["toggleVisibility"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue", "clearNextValue"],
    },
    "FORMAT.SET": {
      actions: ["setFormat", "syncFormatSelectElement"],
    },
    "CHANNEL_INPUT.CHANGE": {
      actions: ["setChannelColorFromInput", "syncInputElements"],
    },
    "EYEDROPPER.CLICK": {
      actions: ["openEyeDropper"],
    },
    "SWATCH_TRIGGER.CLICK": {
      actions: ["setValue", "invokeOnChangeEnd"],
    },
  },

  states: {
    idle: {
      tags: ["closed"],
      on: {
        ...OPEN_ON,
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
        ...OPEN_ON,
        "CHANNEL_INPUT.FOCUS": {
          actions: ["setActiveChannel"],
        },
        "CHANNEL_INPUT.BLUR": {
          target: "idle",
          actions: ["setChannelColorFromInput", "syncInputElements"],
        },
        "TRIGGER.BLUR": {
          target: "idle",
        },
      },
    },

    open: {
      tags: ["open"],
      effects: ["trackPositioning", "trackPopup"],
      // Its inputs can unmount without a blur
      exit: ["clearContentChannelDraft"],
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
            POINTER_DOWN: {
              target: "dragging",
              actions: ["setActiveChannel", "setColorFromPoint", "focusThumb"],
            },
            "AREA.FOCUS": {
              actions: ["setActiveChannel"],
            },
            "CHANNEL_SLIDER.FOCUS": {
              actions: ["setActiveChannel"],
            },
            "CHANNEL.STEP": {
              actions: ["stepChannel", "invokeOnChangeEnd"],
            },
            "CHANNEL_INPUT.BLUR": {
              actions: ["setChannelColorFromInput", "syncInputElements"],
            },
            "SWATCH_TRIGGER.CLICK": [
              {
                guard: and("isOpenControlled", "closeOnSelect"),
                actions: ["setValue", "invokeOnChangeEnd", "invokeOnClose"],
              },
              {
                guard: "closeOnSelect",
                target: "focused",
                actions: ["setValue", "invokeOnChangeEnd", "invokeOnClose", "setReturnFocus"],
              },
              {
                actions: ["setValue", "invokeOnChangeEnd"],
              },
            ],
          },
        },
        dragging: {
          tags: ["dragging"],
          exit: ["clearActiveChannel"],
          effects: ["trackDrag", "disableTextSelection"],
          on: {
            POINTER_MOVE: {
              actions: ["setColorFromPoint", "focusThumb"],
            },
            POINTER_UP: {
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
      trackPopup({ context, scope, prop, send, watchEffect }) {
        if (prop("inline")) return

        return watchEffect([() => prop("modal")], () => {
          const modal = prop("modal")
          // the machine moves focus itself, so this only tracks the layer
          return trackPopup(
            () => dom.getContentEl(scope),
            () => ({
              type: "popover",
              modal: modal ? "pointer" : false,
              manageFocus: false,
              id: scope.id,
              parentId: prop("parentId"),
              getRootNode: scope.getRootNode,
              getTriggerEls: () => [dom.getTriggerEl(scope)],
              persistentElements: prop("persistentElements"),
              onLayerChange: (layer) => context.set("layer", layer),
              dismissable: prop("dismissable"),
              closeWatcher: true,
              onDismiss(details) {
                const { reason } = details
                if (isDismissedFromOutside(details)) {
                  context.set("restoreFocus", !(details.focusable || details.contextmenu))
                }
                send({ type: "INTERACT_OUTSIDE", src: reason, focusVisible: reason === "escape-key" })
              },
            }),
          )
        })
      },
      detectPlatform({ context, scope }) {
        context.set("platform", { supportsEyeDropper: "EyeDropper" in scope.getWin() })
      },
      trackFormControl({ context, scope, send }) {
        const inputEl = dom.getHiddenInputEl(scope)
        return trackFormControl(inputEl, {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            send({ type: "VALUE.SET", value: context.initial("value"), src: "form-reset" })
          },
        })
      },
      trackDrag({ scope, event, send }) {
        return trackDrag(scope.getDoc(), {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            send({ type: "POINTER_MOVE", point, format: event.format, src: event.src })
          },
          onEnd() {
            send({ type: "POINTER_UP", src: event.src })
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
      openEyeDropper(params) {
        const { scope, context, prop, refs, computed } = params
        const win = scope.getWin()
        const isSupported = "EyeDropper" in win
        if (!isSupported) return
        const picker = new win.EyeDropper()
        picker
          .open()
          .then(({ sRGBHex }) => {
            // It can turn disabled or read-only while the user picks
            if (!computed("interactive")) return
            const value = toValue(params, parseColor(sRGBHex))
            setValueWithReason({ context, refs }, value, "eyedropper")
            prop("onValueChangeEnd")?.({
              value,
              valueAsString: value.toString(context.get("format")),
              reason: "eyedropper",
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
        context.set("areaDragPosition", null)
        context.set("sliderDragPercent", null)
      },
      setColorFromPoint(params) {
        const { context, event, scope, prop } = params
        const id = context.get("activeId")
        const dir = prop("dir")

        if (id === "area") {
          const { xChannel, yChannel } = context.get("activeChannel")!
          const percent = dom.getAreaValueFromPoint(scope, event.point, dir)
          if (!percent) return
          context.set("areaDragPosition", percent)
          editColor(params, event.format, (color) =>
            color
              .withChannelValue(xChannel!, color.getChannelPercentValue(xChannel!, percent.x))
              .withChannelValue(yChannel!, color.getChannelPercentValue(yChannel!, 1 - percent.y)),
          )
          return
        }

        const channel = id as ColorChannel
        const percent = dom.getChannelSliderValueFromPoint(scope, event.point, channel, dir)
        if (!percent) return
        const sliderPercent = context.get("activeOrientation") === "vertical" ? percent.y : percent.x
        context.set("sliderDragPercent", sliderPercent)
        editColor(params, event.format, (color) =>
          color.withChannelValue(channel, color.getChannelPercentValue(channel, sliderPercent)),
        )
      },
      setValue(params) {
        const { value, edited } = params.event
        if (edited) setEditedColor(params, value)
        else requestValue(params, toValue(params, value))
      },
      clearNextValue({ refs }) {
        refs.set("nextValue", null)
      },
      syncAreaColor({ context, computed }) {
        context.set("areaColor", { color: computed("areaValue"), value: context.get("value") })
      },
      setFormat({ context, event }) {
        context.set("format", event.format)
      },
      dispatchChangeEvent({ scope, computed }) {
        dispatchInputValueEvent(dom.getHiddenInputEl(scope), { value: computed("valueAsString") })
      },
      clearContentChannelDraft({ refs, scope }) {
        const draft = refs.get("channelDraft")
        if (draft && contains(dom.getContentEl(scope), draft.el)) refs.set("channelDraft", null)
      },
      syncInputElements({ context, computed, scope, refs }) {
        const channelInputEls = dom.getChannelInputEls(scope)
        // Read once the owner has answered, since a controlled value can refuse the change
        refs.get("inputSyncFrame").request(() => {
          const value = context.get("value")
          const areaColor = computed("areaValue")
          const format = context.get("format")
          const draftChannel = refs.get("channelDraft")?.channel
          channelInputEls.forEach((inputEl) => {
            const channel = inputEl.dataset.channel as ExtendedColorChannel | null
            if (channel === draftChannel) return
            setElementValue(inputEl, getChannelValue({ value, areaColor, format, channel }))
          })
        }, scope.getWin())
      },
      invokeOnChangeEnd({ context, prop, refs, event }) {
        const value = refs.get("nextValue") ?? context.get("value")
        refs.set("nextValue", null)
        prop("onValueChangeEnd")?.({
          value,
          valueAsString: value.toString(context.get("format")),
          reason: getValueChangeReason(event),
        })
      },
      setChannelColorFromInput(params) {
        const { context, computed, event, prop, refs } = params
        if (event.type === "CHANNEL_INPUT.BLUR" && !event.edited) return
        const { channel, isTextField, value } = event
        const current = context.get("value")
        const format = context.get("format")
        const alpha = current.getChannelValue("alpha")

        let nextValue: Color
        if (channel === "alpha") {
          const n = parseFloat(value)
          nextValue = current.withChannelValue("alpha", Number.isNaN(n) ? alpha : n)
          context.set("value", nextValue)
        } else if (isTextField) {
          const text = value.trim()
          const color = tryCatch(
            // The hex input doesn't show alpha, so it keeps the current one
            () => (channel === "hex" ? parse(prefixHex(text)).withChannelValue("alpha", alpha) : parse(text)),
            () => current,
          )
          nextValue = toValue(params, color)
          context.set("value", nextValue)
        } else {
          const color = getEditableColor({ value: current, areaColor: computed("areaValue"), format, channel })
          const edited = Number.isNaN(value) ? color : color.withChannelValue(channel, value)
          nextValue = edited.isEqual(color) ? current : setEditedColor(params, edited)
          refs.set("nextValue", null)
        }

        prop("onValueChangeEnd")?.({
          value: nextValue,
          valueAsString: nextValue.toString(format),
          reason: getValueChangeReason(event),
        })
      },
      stepChannel(params) {
        const { channel, format, step, bound } = params.event
        editColor(params, format, (color) => {
          if (!bound) return color.incrementChannel(channel, step)
          const { minValue, maxValue } = color.getChannelRange(channel)
          return color.withChannelValue(channel, bound === "min" ? minValue : maxValue)
        })
      },
      focusThumb({ context, scope, refs }) {
        const id = context.get("activeId")
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope), dom.getContentEl(scope)]
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const el = id === "area" ? dom.getAreaThumbEl(scope) : dom.getChannelSliderThumbEl(scope, id as ColorChannel)
          el?.focus({ preventScroll: true, focusVisible: false })
        }, scope.getWin())
      },
      setInitialFocus({ prop, scope, refs }) {
        refs.get("focusFrame").request(() => {
          const element = getInitialFocus({
            root: dom.getContentEl(scope),
            getInitialEl: prop("initialFocusEl"),
          })
          if (!element) return
          element.focus({ preventScroll: true })
        }, scope.getWin())
      },
      setReturnFocus({ scope, event, refs, prop }) {
        const finalFocusEl = prop("finalFocusEl")
        if (finalFocusEl === false) return
        const contentEl = dom.getContentEl(scope)
        const focusOptions = getReturnFocusOptions(event)
        refs.get("focusFrame").request(() => {
          // Keep focus that moved elsewhere (e.g. from `onValueChange`)
          if (isFocusOutside(scope.getActiveElement(), [contentEl])) return
          const element = finalFocusEl?.() ?? dom.getTriggerEl(scope)
          element?.focus(focusOptions)
        }, scope.getWin())
      },
      syncFormatSelectElement({ context, scope, refs }) {
        const selectEl = dom.getFormatSelectEl(scope)
        if (!selectEl) return
        refs.get("formatSyncFrame").request(() => setElementValue(selectEl, context.get("format")), scope.getWin())
      },
      cancelFrames({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("inputSyncFrame").cancel()
        refs.get("formatSyncFrame").cancel()
      },
      syncValueWithFormat(params) {
        const { context, refs } = params
        const value = context.get("value")
        const newValue = toValue(params, value)
        if (newValue.isEqual(value)) return
        setValueWithReason({ context, refs }, newValue, "format-change")
      },
      invokeOnOpen({ prop, context, event }) {
        if (prop("inline")) return
        prop("onOpenChange")?.({ open: true, value: context.get("value"), reason: getOpenChangeReason(event) })
      },
      invokeOnClose({ prop, context, event }) {
        if (prop("inline")) return
        prop("onOpenChange")?.({ open: false, value: context.get("value"), reason: getOpenChangeReason(event) })
      },
      toggleVisibility({ prop, event, send }) {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE", previousEvent: event })
      },
    },
  },
})

function getOpenChangeReason(event: Params<ColorPickerSchema>["event"]) {
  return event.src as OpenChangeReason | undefined
}

function getReturnFocusOptions(event: Record<string, any>): FocusOptions {
  const focusVisible = event.focusVisible ?? event.previousEvent?.focusVisible
  return focusVisible == null ? { preventScroll: true } : { preventScroll: true, focusVisible }
}

function fitGamut(prop: Params<ColorPickerSchema>["prop"], color: Color) {
  const gamut = prop("gamut")
  return gamut ? toGamut(color, gamut) : color
}

type ValueParams = Pick<Params<ColorPickerSchema>, "context" | "computed" | "prop" | "refs">

/** Sets the color and remembers it for `onValueChangeEnd` */
function requestValue({ context, refs }: Pick<ValueParams, "context" | "refs">, value: Color) {
  refs.set("nextValue", value)
  context.set("value", value)
}

/** `color` in the picker's format and gamut; a gray made by the conversion takes the hue of `hueSource` */
function toValue(params: ValueParams, color: Color, hueSource?: Color, format = params.context.get("format")): Color {
  const { prop } = params
  if (color.getFormat() === format) return fitGamut(prop, color)
  const next = withHueOf(color.toFormat(format), hueSource ?? getHueSource(params, color))
  return fitGamut(prop, next)
}

function getHueSource({ context, computed }: ValueParams, color: Color): Color {
  if (hasHue(color) && !isHuePowerless(color)) return color
  const value = context.get("value")
  if (hasHue(value)) return value
  return getAreaHueColor(computed("areaValue"), context.get("format"))
}

/** Edits the color a slider shows, or the area's when the slider has no format of its own */
function editColor(params: ValueParams, sliderFormat: ColorFormat | undefined, edit: (color: Color) => Color) {
  const { context, computed } = params
  const format = context.get("format")
  const areaColor = computed("areaValue")

  if (sliderFormat) {
    const current = getSliderColor({ value: context.get("value"), areaColor, format, sliderFormat })
    const color = edit(current)
    if (!color.isEqual(current)) setEditedColor(params, color)
    return
  }

  const color = edit(areaColor)
  if (color.isEqual(areaColor)) return
  const hueFormat = getHueFormat(format)
  const edited = withHueOf(fromAreaColor(color, hueFormat), getAreaHueColor(color, hueFormat))
  const value = toValue(params, edited, undefined, hueFormat)
  context.set("areaColor", { color, value })
  requestValue(params, value)
}

/** Sets a color whose channel was edited, remembering what the picker's format can't hold */
function setEditedColor(params: ValueParams, color: Color): Color {
  const { context, computed } = params

  // The edit's own hue wins, even on a gray
  const format = context.get("format")
  const value = hasHue(color) ? toValue(params, color, color, getHueFormat(format)) : toValue(params, color)

  if (sharesAreaHue(format, color.getFormat())) {
    context.set("areaColor", { color: color.toFormat(computed("areaValue").getFormat()), value })
  }
  requestValue(params, value)
  return value
}

function getValueChangeReason(event: ColorPickerSchema["event"]) {
  return event.src as ValueChangeReason | undefined
}

/** Sets the color outside an event and records why, for `onValueChange` */
function setValueWithReason(
  { context, refs }: Pick<Params<ColorPickerSchema>, "context" | "refs">,
  value: Color,
  reason: ValueChangeReason,
) {
  refs.set("valueReason", reason)
  context.set("value", value)
  refs.set("valueReason", undefined)
}
