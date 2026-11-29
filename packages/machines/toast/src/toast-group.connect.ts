import type { Service } from "@zag-js/core"
import { contains } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { parts } from "./toast.anatomy"
import * as dom from "./toast.dom"
import type { GroupState, ToastGroupApi, ToastGroupSchema } from "./toast.types"
import { getGroupPlacementStyle } from "./toast.utils"

// `KeyT` and `Digit1` read as `T` and `1`
const KEY_PREFIX_RE = /Key|Digit/g

export function groupConnect<T extends PropTypes, O = any>(
  service: Service<ToastGroupSchema>,
  normalize: NormalizeProps<T>,
): ToastGroupApi<T, O> {
  //
  const { context, prop, send, refs, computed, scope } = service

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getGroupState(): GroupState {
    const placement = computed("placement")
    const [side, align = "center"] = placement.split("-")
    return { placement, side, align }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    getCount() {
      return context.get("toasts").length
    },
    getToasts() {
      return context.get("toasts")
    },
    getGroupState,
    getGroupProps(options = {}) {
      const { label = "Notifications" } = options
      const { hotkey } = prop("store").attrs
      const hotkeyLabel = hotkey.join("+").replace(KEY_PREFIX_RE, "")
      const groupState = getGroupState()
      const { placement, side, align } = groupState

      return normalize.element({
        ...parts.group.attrs(scope.id),
        dir: prop("dir"),
        tabIndex: -1,
        role: "region",
        "aria-label": `${label}, ${placement} (${hotkeyLabel})`,
        // stays usable while a modal makes the page inert
        "data-inert-ignore": "",
        id: dom.getRegionId(placement),
        "data-placement": placement,
        "data-side": side,
        "data-align": align,
        style: getGroupPlacementStyle(service, placement),
        onMouseEnter() {
          if (refs.get("ignoreMouseTimer").isActive()) return
          send({ type: "REGION.POINTER_ENTER", placement })
        },
        onMouseMove() {
          if (refs.get("ignoreMouseTimer").isActive()) return
          send({ type: "REGION.POINTER_ENTER", placement })
        },
        onMouseLeave() {
          if (refs.get("ignoreMouseTimer").isActive()) return
          send({ type: "REGION.POINTER_LEAVE", placement })
        },
        onFocus(event) {
          send({ type: "REGION.FOCUS", target: event.relatedTarget })
        },
        onBlur(event) {
          if (refs.get("isFocusWithin") && !contains(event.currentTarget, event.relatedTarget)) {
            queueMicrotask(() => send({ type: "REGION.BLUR" }))
          }
        },
      })
    },

    subscribe(fn) {
      const store = prop("store")
      return store.subscribe(() => fn(context.get("toasts")))
    },
  }
}
