import { getComputedStyle } from "@zag-js/dom-query"

/**
 * The height the element will have once a running height transition ends.
 * Falls back to the measured height when no transition is running.
 */
export function getTargetHeight(el: HTMLElement): number {
  const height = el.getBoundingClientRect().height

  const transition = el.getAnimations?.().find((animation) => {
    return "transitionProperty" in animation && animation.transitionProperty === "height"
  })
  if (!transition) return height

  const effect = transition.effect as KeyframeEffect | null
  const keyframes = effect?.getKeyframes?.() ?? []
  const endHeight = Number.parseFloat(String(keyframes[keyframes.length - 1]?.height))
  if (!Number.isFinite(endHeight)) return height

  const style = getComputedStyle(el)
  if (style.boxSizing === "border-box") return endHeight

  const toPx = (value: string) => Number.parseFloat(value) || 0
  return (
    endHeight +
    toPx(style.paddingTop) +
    toPx(style.paddingBottom) +
    toPx(style.borderTopWidth) +
    toPx(style.borderBottomWidth)
  )
}
