import { createGuards, createMachine, type Params } from "@zag-js/core"
import { AnimationFrame, whenNode } from "@zag-js/dom-query"
import { dispatchInputValueEvent, trackFormControl } from "@zag-js/dom-query/form"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createSharedMutationObserver, resizeObserverBorderBox, trackRenderedParts } from "@zag-js/dom-query/observe"
import type { Rect } from "@zag-js/types"
import { callAll } from "@zag-js/utils/functions"
import { isEqual } from "@zag-js/utils/object"
import * as dom from "./segmented-control.dom"
import type { SegmentedControlSchema } from "./segmented-control.types"

const { not } = createGuards()

const itemsObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["disabled"],
})

export const machine = createMachine<SegmentedControlSchema>({
  props({ props }) {
    return {
      loopFocus: true,
      ...props,
      orientation: props.orientation ?? props.toolbar?.orientation ?? "horizontal",
      disabled: props.disabled || props.field?.disabled || props.toolbar?.disabled,
      invalid: props.invalid || props.field?.invalid,
      required: props.required || props.field?.required,
      readOnly: props.readOnly || props.field?.readOnly,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      rendered: bindable<{ label: boolean }>(() => ({
        defaultValue: { label: true },
      })),
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value })
        },
      })),
      activeValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      focusedValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      focusVisibleValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      hoveredValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      previewValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      tabStopValue: bindable<string | null>(() => ({
        defaultValue: null,
      })),
      indicatorRect: bindable<Rect | null>(() => ({
        defaultValue: null,
      })),
      indicatorInstant: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      fieldsetDisabled: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      ssr: bindable<boolean>(() => ({
        defaultValue: true,
      })),
    }
  },

  refs() {
    return {
      indicatorCleanup: null,
      indicatorFrame: AnimationFrame.create(),
    }
  },

  computed: {
    isDisabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    indicatorValue: ({ prop, context }) => {
      const previewValue = context.get("previewValue")
      return prop("previewOnHover") && previewValue != null ? previewValue : context.get("value")
    },
  },

  entry: ["syncIndicatorRect", "syncTabStopValue", "syncSsr"],

  exit: ["cleanupObserver", "cancelIndicatorFrame"],

  effects: ["trackFormControlState", "trackFocusVisible", "trackRenderedElements", "trackItems"],

  watch({ track, action, context, computed, prop }) {
    track([() => context.get("value")], () => {
      action(["syncInputValue", "syncTabStopValue"])
    })
    track([() => computed("indicatorValue")], () => {
      action(["syncIndicatorRect"])
    })
    // Layout jumps, so the indicator jumps with it
    track([() => prop("orientation"), () => prop("dir")], () => {
      action(["snapIndicator", "syncIndicatorRect"])
    })
    track([() => prop("previewOnHover")], () => {
      action(["clearPreviewValue"])
    })
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "ITEM.CLICK": {
      guard: not("isReadOnly"),
      actions: ["setValue"],
    },
    "FOCUS.MOVE": [{ guard: "isReadOnly", actions: ["moveFocus"] }, { actions: ["moveFocus", "selectFocusedItem"] }],
    "ITEM.POINTER_MOVE": {
      actions: ["setHoveredValue", "setPreviewValue"],
    },
    "ITEM.POINTER_LEAVE": {
      actions: ["clearHoveredValue"],
    },
    "ROOT.POINTER_LEAVE": {
      actions: ["clearPreviewValue"],
    },
    "ITEM.PRESS": {
      actions: ["setActiveValue"],
    },
    "ITEM.RELEASE": {
      actions: ["clearActiveValue"],
    },
    "ITEM.FOCUS": {
      actions: ["setFocusedValue"],
    },
    "ITEM.BLUR": {
      actions: ["clearFocusedValue"],
    },
    "ITEMS.MUTATE": {
      actions: ["snapIndicator", "syncIndicatorRect", "syncTabStopValue"],
    },
    "INDICATOR.RESIZE": [
      // A running transition retargets to the new rect instead of snapping
      { guard: "isIndicatorTransitioning", actions: ["setResizedIndicatorRect"] },
      { actions: ["snapIndicator", "setResizedIndicatorRect"] },
    ],
  },

  states: {
    idle: {},
  },

  implementations: {
    guards: {
      isReadOnly: ({ prop }) => !!prop("readOnly"),
      isIndicatorTransitioning: ({ event }) => !!event.transitioning,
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

      trackItems({ scope, send }) {
        return whenNode(
          () => dom.getRootEl(scope),
          (el) => itemsObserver.observe(el, () => send({ type: "ITEMS.MUTATE" })),
        )
      },

      trackFormControlState({ context, scope }) {
        return trackFormControl(dom.getRootEl(scope), {
          onFieldsetDisabledChange(disabled) {
            context.set("fieldsetDisabled", disabled)
          },
          onFormReset() {
            context.set("value", context.initial("value"))
          },
        })
      },

      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },
    },

    actions: {
      setValue({ context, event }) {
        context.set("value", event.value)
      },

      moveFocus({ context, event, prop, scope }) {
        const itemEl = dom.getFocusTargetEl(scope, context.get("focusedValue"), event.to, !!prop("loopFocus"))
        itemEl?.focus({ preventScroll: true })
      },

      selectFocusedItem({ context, scope }) {
        const value = scope.getActiveElement()?.getAttribute("data-value")
        if (value != null) context.set("value", value)
      },

      setHoveredValue({ context, event }) {
        context.set("hoveredValue", event.value)
      },

      clearHoveredValue({ context }) {
        context.set("hoveredValue", null)
      },

      // Leaving one item for the gap before the next keeps the indicator where it is
      setPreviewValue({ context, event, prop }) {
        if (!prop("previewOnHover") || event.pointerType === "touch") return
        context.set("previewValue", event.value)
      },

      clearPreviewValue({ context }) {
        context.set("previewValue", null)
      },

      setActiveValue({ context, event }) {
        context.set("activeValue", event.value)
      },

      clearActiveValue({ context }) {
        context.set("activeValue", null)
      },

      setFocusedValue({ context, event }) {
        context.set("focusedValue", event.value)
        context.set("focusVisibleValue", event.focusVisible ? event.value : null)
      },

      clearFocusedValue({ context }) {
        context.set("focusedValue", null)
        context.set("focusVisibleValue", null)
      },

      syncTabStopValue({ context, scope }) {
        const checkedEl = dom.getItemEl(scope, context.get("value"))
        const reachable = checkedEl != null && !checkedEl.disabled
        context.set("tabStopValue", reachable ? null : (dom.getEnabledItemEls(scope)[0]?.dataset.value ?? null))
      },

      syncInputValue({ context, scope }) {
        dispatchInputValueEvent(dom.getHiddenInputEl(scope), { value: context.get("value") ?? "" })
      },

      syncSsr({ context }) {
        context.set("ssr", false)
      },

      snapIndicator({ context, refs }) {
        snapIndicator({ context, refs })
      },

      cancelIndicatorFrame({ context, refs }) {
        refs.get("indicatorFrame").cancel()
        context.set("indicatorInstant", false)
      },

      cleanupObserver({ refs }) {
        refs.get("indicatorCleanup")?.()
      },

      setResizedIndicatorRect({ context, event }) {
        context.set("indicatorRect", event.rect)
      },

      syncIndicatorRect({ context, scope, refs, send, computed }) {
        refs.get("indicatorCleanup")?.()
        refs.set("indicatorCleanup", null)

        const indicatorEl = dom.getIndicatorEl(scope)
        if (!indicatorEl) return

        const getRect = () => {
          const itemEl = dom.getItemEl(scope, computed("indicatorValue"))
          return itemEl ? dom.getOffsetRect(itemEl) : null
        }

        const rect = getRect()
        if (!rect) {
          context.set("indicatorRect", null)
          return
        }

        // Nothing to slide from: first placement, or the indicator was hidden
        if (isRectEmpty(context.get("indicatorRect"))) {
          snapIndicator({ context, refs })
        }
        context.set("indicatorRect", (prev) => (isEqual(prev, rect) ? prev : rect))

        // Any item can resize and shift the one under the indicator. Observers fire once on observe,
        // so only real changes count
        const onResize = () => {
          const rect = getRect()
          if (!rect || isEqual(context.get("indicatorRect"), rect)) return
          send({ type: "INDICATOR.RESIZE", rect, transitioning: indicatorEl.getAnimations?.().length > 0 })
        }

        const rootEl = dom.getRootEl(scope)
        refs.set(
          "indicatorCleanup",
          callAll(
            ...dom.getItemEls(scope).map((el) => resizeObserverBorderBox.observe(el, onResize)),
            rootEl ? resizeObserverBorderBox.observe(rootEl, onResize) : undefined,
          ),
        )
      },
    },
  },
})

// Clear after two frames so the style recalc always sees `data-instant`
function snapIndicator({ context, refs }: Pick<Params<SegmentedControlSchema>, "context" | "refs">) {
  const frame = refs.get("indicatorFrame")
  context.set("indicatorInstant", true)
  frame.request(() => frame.request(() => context.set("indicatorInstant", false)))
}

const isRectEmpty = (rect: Rect | null) => rect == null || (rect.width === 0 && rect.height === 0)
