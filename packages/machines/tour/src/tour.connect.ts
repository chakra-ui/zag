import { mergeProps } from "@zag-js/core"
import { dataAttr, getEventTarget, isEditableElement } from "@zag-js/dom-query"
import { getPlacementDetails, getPlacementStyles } from "@zag-js/popper"
import type { NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { toPx } from "@zag-js/utils/number"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./tour.anatomy"
import * as dom from "./tour.dom"
import type {
  BackdropState,
  ContentState,
  PositionerState,
  SpotlightState,
  StepActionMap,
  TourApi,
  TourService,
  IntlTranslations,
} from "./tour.types"
import { getClipPath } from "./utils/clip-path"
import { getEffectiveStepIndex, getEffectiveSteps, isDialogStep, isTooltipPlacement, isTooltipStep } from "./utils/step"

const defaultTranslations: Required<IntlTranslations> = {
  nextStep: "next step",
  previousStep: "previous step",
  close: "close tour",
  progressText: ({ current, total }) => `${current + 1} of ${total}`,
  skip: "skip tour",
}

export function connect<T extends PropTypes>(service: TourService, normalize: NormalizeProps<T>): TourApi<T> {
  const { state, context, computed, send, prop, scope } = service
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))
  const open = state.hasTag("open")

  const steps = Array.from(context.get("steps"))
  const stepIndex = computed("stepIndex")
  const step = computed("step")
  const hasTarget = typeof step?.target?.() !== "undefined"

  const hasNextStep = computed("hasNextStep")
  const hasPreviousStep = computed("hasPreviousStep")

  const firstStep = computed("isFirstStep")
  const lastStep = computed("isLastStep")

  const placement = context.get("currentPlacement")
  const { side: placementSide, align: placementAlign } = getPlacementDetails(
    isTooltipPlacement(placement) ? placement : undefined,
  )
  const targetRect = context.get("targetRect")
  // No visible previous step to move from (first open, reopen, same step), so parts should snap instead of animate
  const instant = context.get("suppressSpotlightTransition")
  const floatingOffset = context.get("floatingOffset")
  const tooltipPositioned = isTooltipStep(step) && floatingOffset != null

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getBackdropState(): BackdropState {
    return { open, type: step?.type }
  }

  function getSpotlightState(): SpotlightState {
    return { open, hasTarget: !!step?.target?.() }
  }

  function getPositionerState(): PositionerState {
    return { type: step?.type, placement, side: placementSide, align: placementAlign }
  }

  function getContentState(): ContentState {
    return { open, type: step?.type, placement, side: placementSide, align: placementAlign, stepId: step?.id ?? null }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  const popperStyles = getPlacementStyles({
    strategy: "absolute",
    placement: tooltipPositioned && isTooltipPlacement(placement) ? placement : undefined,
  })

  const clipPath = getClipPath({
    enabled: isTooltipStep(step),
    rect: targetRect,
    rootSize: context.get("boundarySize"),
    radius: prop("spotlightRadius"),
  })

  const actionMap: StepActionMap = {
    next() {
      send({ type: "STEP.NEXT", src: "actionTrigger" })
    },
    previous() {
      send({ type: "STEP.PREV", src: "actionTrigger" })
    },
    dismiss() {
      send({ type: "DISMISS", src: "actionTrigger" })
    },
    skip() {
      send({ type: "SKIP", src: "actionTrigger" })
    },
    goto(id) {
      send({ type: "STEP.SET", value: id, src: "actionTrigger" })
    },
  }

  return {
    open: open,
    totalSteps: steps.length,
    stepIndex,
    step,
    hasNextStep,
    hasPreviousStep,
    firstStep,
    lastStep,
    addStep(step) {
      const next = steps.concat(step)
      send({ type: "STEPS.SET", value: next, src: "addStep" })
    },
    removeStep(id) {
      const next = steps.filter((step) => step.id !== id)
      send({ type: "STEPS.SET", value: next, src: "removeStep" })
    },
    updateStep(id, stepOverrides) {
      const next = steps.map((step) => (step.id === id ? mergeProps(step, stepOverrides) : step))
      send({ type: "STEPS.SET", value: next, src: "updateStep" })
    },
    setSteps(steps) {
      send({ type: "STEPS.SET", value: steps, src: "setSteps" })
    },
    setStep(id) {
      send({ type: "STEP.SET", value: id })
    },
    start(id) {
      send({ type: "START", value: id })
    },
    isValidStep(id) {
      return steps.some((step) => step.id === id)
    },
    isCurrentStep(id) {
      return Boolean(step?.id === id)
    },
    next() {
      send({ type: "STEP.NEXT" })
    },
    previous() {
      send({ type: "STEP.PREV" })
    },
    getProgressPercent() {
      const index = getEffectiveStepIndex(steps, step?.id)
      const total = getEffectiveSteps(steps).length
      return ((index + 1) / total) * 100
    },
    getProgressText() {
      const index = getEffectiveStepIndex(steps, step?.id)
      const total = getEffectiveSteps(steps).length
      const details = { current: index, total }
      return translations.progressText(details)
    },

    getBackdropState,
    getBackdropProps() {
      const backdropState = getBackdropState()
      return normalize.element({
        ...parts.backdrop.attrs(scope.id),
        dir: prop("dir"),
        hidden: !backdropState.open,
        "data-state": backdropState.open ? "open" : "closed",
        "data-type": backdropState.type,
        "data-instant": dataAttr(instant),
        style: {
          "--tour-layer": 0,
          clipPath: isTooltipStep(step) ? `path("${clipPath}")` : undefined,
          position: isDialogStep(step) ? "fixed" : "absolute",
          inset: "0",
          willChange: isTooltipStep(step) ? "clip-path" : undefined,
        },
      })
    },

    getSpotlightState,
    getSpotlightProps() {
      const spotlightState = getSpotlightState()
      return normalize.element({
        ...parts.spotlight.attrs(scope.id),
        hidden: !spotlightState.open || !spotlightState.hasTarget,
        "data-instant": dataAttr(instant),
        style: {
          "--tour-layer": 1,
          "--spotlight-x": toPx(targetRect.x),
          "--spotlight-y": toPx(targetRect.y),
          "--spotlight-width": toPx(targetRect.width),
          "--spotlight-height": toPx(targetRect.height),
          position: "absolute",
          width: "var(--spotlight-width)",
          height: "var(--spotlight-height)",
          left: "var(--spotlight-x)",
          top: "var(--spotlight-y)",
          borderRadius: toPx(prop("spotlightRadius")),
          pointerEvents: "none",
          transitionDuration: instant ? "0ms" : undefined,
          transitionDelay: instant ? "0ms" : undefined,
        },
      })
    },

    getProgressTextProps() {
      return normalize.element({
        ...parts.progressText.attrs(scope.id),
      })
    },

    getPositionerState,
    getPositionerProps() {
      const positionerState = getPositionerState()
      return normalize.element({
        ...parts.positioner.attrs(scope.id),
        dir: prop("dir"),
        "data-type": positionerState.type,
        "data-placement": positionerState.placement,
        "data-side": positionerState.side,
        "data-align": positionerState.align,
        "data-instant": dataAttr(instant),
        style: {
          "--tour-layer": 2,
          ...(positionerState.type === "tooltip" && {
            ...popperStyles.floating,
            ...(floatingOffset && {
              "--x": toPx(floatingOffset.x),
              "--y": toPx(floatingOffset.y),
            }),
          }),
          ...(!open && { pointerEvents: "none" }),
        },
      })
    },

    getArrowProps() {
      return normalize.element({
        ...parts.arrow.attrs(scope.id),
        dir: prop("dir"),
        style: {
          ...popperStyles.arrow,
          visibility: tooltipPositioned ? undefined : "hidden",
        },
        opacity: hasTarget ? undefined : 0,
      })
    },

    getArrowTipProps() {
      return normalize.element({
        ...parts.arrowTip.attrs(scope.id),
        dir: prop("dir"),
        style: popperStyles.arrowTip,
      })
    },

    getContentState,
    getContentProps() {
      const contentState = getContentState()
      return normalize.element({
        ...parts.content.attrs(scope.id),
        id: dom.getContentId(scope),
        dir: prop("dir"),
        role: "dialog",
        "aria-modal": "true",
        "aria-live": "polite",
        "aria-atomic": "true",
        hidden: !contentState.open,
        "data-state": contentState.open ? "open" : "closed",
        "data-type": contentState.type,
        "data-placement": contentState.placement,
        "data-side": contentState.side,
        "data-align": contentState.align,
        "data-step": contentState.stepId,
        "aria-labelledby": dom.getTitleId(scope),
        "aria-describedby": dom.getDescriptionId(scope),
        tabIndex: -1,
        onKeyDown(event) {
          if (event.defaultPrevented) return
          if (!prop("keyboardNavigation")) return
          // let arrow keys move the caret in inputs rendered inside the step
          if (isEditableElement(getEventTarget(event))) return
          const isRtl = prop("dir") === "rtl"
          switch (event.key) {
            case "ArrowRight":
              if (!hasNextStep) return
              send({ type: isRtl ? "STEP.PREV" : "STEP.NEXT", src: "keydown" })
              break
            case "ArrowLeft":
              if (!hasPreviousStep) return
              send({ type: isRtl ? "STEP.NEXT" : "STEP.PREV", src: "keydown" })
              break
            default:
              break
          }
        },
      })
    },

    getTitleProps() {
      return normalize.element({
        ...parts.title.attrs(scope.id),
        id: dom.getTitleId(scope),
        "data-placement": hasTarget ? placement : "center",
        "data-side": hasTarget ? placementSide : undefined,
        "data-align": hasTarget ? placementAlign : undefined,
      })
    },

    getDescriptionProps() {
      return normalize.element({
        ...parts.description.attrs(scope.id),
        id: dom.getDescriptionId(scope),
        "data-placement": hasTarget ? placement : "center",
        "data-side": hasTarget ? placementSide : undefined,
        "data-align": hasTarget ? placementAlign : undefined,
      })
    },

    getCloseTriggerProps() {
      return normalize.button({
        ...parts.closeTrigger.attrs(scope.id),
        type: "button",
        "data-type": step?.type,
        "aria-label": translations.close,
        onClick: actionMap.dismiss,
      })
    },

    getActionTriggerProps(props) {
      const { action, attrs } = props.action

      let actionProps: Record<string, any> = {}

      switch (action) {
        case "next":
          actionProps = {
            "data-type": "next",
            disabled: !hasNextStep,
            "data-disabled": dataAttr(!hasNextStep),
            onClick: actionMap.next,
          }
          break

        case "previous":
          actionProps = {
            "data-type": "previous",
            disabled: !hasPreviousStep,
            "data-disabled": dataAttr(!hasPreviousStep),
            onClick: actionMap.previous,
          }
          break

        case "dismiss":
          actionProps = {
            "data-type": "close",
            onClick: actionMap.dismiss,
          }
          break

        case "skip":
          actionProps = {
            "data-type": "skip",
            onClick: actionMap.skip,
          }
          break

        default:
          actionProps = {
            "data-type": "custom",
            onClick() {
              if (typeof action === "function") {
                action(actionMap)
              }
            },
          }
          break
      }

      return normalize.button({
        ...parts.actionTrigger.attrs(scope.id),
        type: "button",
        ...attrs,
        ...actionProps,
      })
    },
  }
}
