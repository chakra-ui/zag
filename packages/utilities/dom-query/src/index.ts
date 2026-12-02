// Stateless DOM helpers shared by most machines. Subsystems live in their own entrypoints.

/* -----------------------------------------------------------------------------
 * Nodes and focus
 * -----------------------------------------------------------------------------*/

export {
  contains,
  getAncestorElements,
  getDocument,
  getDocumentElement,
  getNodeName,
  getParentElement,
  getParentNode,
  getRootNode,
  getWindow,
  isAnchorElement,
  isDocument,
  isEditableElement,
  isElement,
  isElementVisible,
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
export { whenNode, type WhenNodeOptions } from "./when-node"

/* -----------------------------------------------------------------------------
 * Events
 * -----------------------------------------------------------------------------*/

export { addDomEvent, addGlobalEvent, getEventTarget, getNativeEvent, isSelfTarget } from "./event"
export {
  getEventKey,
  getEventMove,
  getEventStep,
  isComposingEvent,
  isCtrlOrMetaKey,
  isModifierKey,
  getModifierKeys,
  isPrintableKey,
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

export { getByTypeahead, type SearchableItem, type TypeaheadOptions } from "./typeahead"

/* -----------------------------------------------------------------------------
 * Measuring
 * -----------------------------------------------------------------------------*/

export { getElementRect, getWindowRect, type ElementRectOptions, type WindowRectOptions } from "./rect"

/* -----------------------------------------------------------------------------
 * Timing
 * -----------------------------------------------------------------------------*/

export { AnimationFrame, nextTick, raf } from "./raf"
export { AnimationFrameInterval, AnimationFrameTimeout, Timeout } from "./timeout"
export { waitForAnimationEnd } from "./animation"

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
