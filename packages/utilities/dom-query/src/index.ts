// Stateless DOM helpers shared by most machines. Subsystems live in their own entrypoints.

/* -----------------------------------------------------------------------------
 * Nodes and focus
 * -----------------------------------------------------------------------------*/

export {
  closest,
  contains,
  getAncestorElements,
  getDocument,
  getDocumentElement,
  getElementText,
  getNodeName,
  getParentElement,
  getParentNode,
  getRootNode,
  getWindow,
  isAnchorElement,
  isDocument,
  isEditableElement,
  isElement,
  isElementHidden,
  isElementDisabled,
  isElementVisible,
  isFileInputElement,
  isHTMLElement,
  isInputElement,
  isNode,
  isRootElement,
  isShadowRoot,
  isWindow,
} from "./node"
export { getActiveElement, isActiveElement, isFocusOutside, tryFocusElement, type TryFocusOptions } from "./focus"

/* -----------------------------------------------------------------------------
 * Querying and scope
 * -----------------------------------------------------------------------------*/

export { escapeSelectorValue, query, queryAll } from "./query"
export { createScope, type ScopeContext } from "./scope"
export { globalStore } from "./global-store"
export { whenNode, type WhenNodeOptions } from "./when-node"

/* -----------------------------------------------------------------------------
 * Events
 * -----------------------------------------------------------------------------*/

export { addDomEvent, addGlobalEvent, getEventTarget, getInputType, getNativeEvent, isSelfTarget } from "./event"
export {
  getEventKey,
  getEventMove,
  getEventStep,
  isComposingEvent,
  isCtrlOrMetaKey,
  isModifierKey,
  getModifierKeys,
  isPrintableKey,
  isSelectAllKey,
  type EventMove,
  type EventMoveOptions,
  type ModifierKeys,
} from "./keyboard"
export {
  getEventPoint,
  getPopupActivationDirection,
  getRelativeDirection,
  getRelativePoint,
  getScale,
  isContextMenuEvent,
  isLeftClick,
  isVirtualClick,
  type PercentValueOptions,
  type RelativeDirectionOptions,
} from "./pointer"
export { clickIfLink, isDownloadingEvent, isOpeningInNewTab } from "./link"

/* -----------------------------------------------------------------------------
 * Items
 * -----------------------------------------------------------------------------*/

/* -----------------------------------------------------------------------------
 * Measuring
 * -----------------------------------------------------------------------------*/

export { getElementRect, getWindowRect, type ElementRectOptions, type WindowRectOptions } from "./rect"

/* -----------------------------------------------------------------------------
 * Timing
 * -----------------------------------------------------------------------------*/

export { AnimationFrame, nextTick, raf } from "./raf"
export { AnimationFrameInterval, AnimationFrameTimeout, Microtask, startTimeout, Timeout } from "./timeout"
export { waitForAnimationEnd } from "./animation"
export { prefersReducedMotion, trackPrefersReducedMotion } from "./motion"
export { trackPageFocus } from "./page-focus"

/* -----------------------------------------------------------------------------
 * Attributes and style
 * -----------------------------------------------------------------------------*/

export { ariaAttr, dataAttr, isOwnedBy, setAttribute } from "./attr"
export { getComputedStyle, MAX_Z_INDEX, setStyle, setStyleProperty, visuallyHiddenStyle } from "./style"

/* -----------------------------------------------------------------------------
 * Platform
 * -----------------------------------------------------------------------------*/

export * from "./platform"

/* -----------------------------------------------------------------------------
 * Types used in the signatures above
 * -----------------------------------------------------------------------------*/

export type { Booleanish, EventKeyOptions, HTMLElementWithValue, NativeEvent, Point } from "./types"
