import { setup } from "@zag-js/core"
import { AnimationFrame, addDomEvent, addGlobalEvent, getEventTarget, whenNode } from "@zag-js/dom-query"
import { clearCustomValidity, trackFormControl } from "@zag-js/dom-query/form"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { getFirstTabbable, isTabbable } from "@zag-js/dom-query/tabbable"
import { isEqual } from "@zag-js/utils/object"
import * as dom from "./field.dom"
import type { FieldParams, FieldSchema, ValidateResult, ValiditySnapshot } from "./field.types"
import {
  getControlsSnapshot,
  getFirstInvalidControl,
  getFormValues,
  getRepresentativeControl,
  getValiditySnapshot,
  resolveValidation,
  shouldCommit,
  suppressValueMissing,
  toErrorArray,
} from "./field.utils"

const partsObserver = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["hidden", "id"],
})

const { createMachine } = setup<FieldSchema>()

export const machine = createMachine({
  props({ props }) {
    return {
      dir: "ltr",
      disabled: false,
      readOnly: false,
      required: false,
      validationMode: "onSubmit",
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable }) {
    return {
      touched: bindable<boolean>(() => ({
        defaultValue: false,
        value: prop("touched"),
      })),
      dirty: bindable<boolean>(() => ({
        defaultValue: false,
        value: prop("dirty"),
      })),
      filled: bindable<boolean>(() => ({ defaultValue: false })),
      focused: bindable<boolean>(() => ({ defaultValue: false })),
      validating: bindable<boolean>(() => ({ defaultValue: false })),
      errors: bindable<string[]>(() => ({ defaultValue: [] })),
      validity: bindable<ValiditySnapshot | null>(() => ({ defaultValue: null })),
      errorTextIds: bindable<string[]>(() => ({ defaultValue: [] })),
      helperTextIds: bindable<string[]>(() => ({ defaultValue: [] })),
      hasLabel: bindable<boolean>(() => ({ defaultValue: false })),
      fieldsetErrorTextId: bindable<string | null>(() => ({ defaultValue: null })),
      fieldsetDisabled: bindable<boolean>(() => ({ defaultValue: false })),
      submitAttempted: bindable<boolean>(() => ({ defaultValue: false })),
      dismissedErrorsKey: bindable<string | null>(() => ({ defaultValue: null })),
    }
  },

  refs() {
    return {
      markedDirty: false,
      initialKey: null,
      valueKey: null,
      seq: 0,
      customError: null,
      resetFrame: AnimationFrame.create(),
    }
  },

  computed: {
    externalErrors: ({ prop, context }) => {
      const errors = toErrorArray(prop("errors"))
      return errors.join("\n") === context.get("dismissedErrorsKey") ? [] : errors
    },
    disabled: ({ prop, context }) => !!prop("disabled") || context.get("fieldsetDisabled"),
    valid: ({ prop, context, computed }) => {
      if (prop("invalid") || computed("externalErrors").length > 0) return false
      if (prop("disabled") || context.get("fieldsetDisabled")) return null
      return context.get("validity")?.valid ?? null
    },
    invalid: ({ prop, context, computed }) => {
      if (prop("invalid") || computed("externalErrors").length > 0) return true
      if (prop("disabled") || context.get("fieldsetDisabled")) return false
      return context.get("validity")?.valid === false
    },
  },

  watch({ track, prop, context, refs }) {
    track([() => prop("disabled")], () => {
      if (prop("disabled") && context.get("focused")) {
        context.set("focused", false)
      }
    })
    track([() => context.get("dirty")], () => {
      if (context.get("dirty")) refs.set("markedDirty", true)
    })
  },

  effects: ["trackControls", "trackFocus", "trackTextParts", "trackFieldsetError"],

  exit: ["cancelResetFrame"],

  on: {
    "CONTROL.FOCUS": {
      actions: ["setFocused"],
    },
    "CONTROL.BLUR": [
      { guard: "shouldCommit", actions: ["setBlurred", "commitValidation"] },
      { actions: ["setBlurred"] },
    ],
    "CONTROL.CHANGE": [
      { guard: "isValueUnchanged" },
      { guard: "shouldCommit", actions: ["dismissExternalErrors", "trackValueState", "commitValidation"] },
      { actions: ["dismissExternalErrors", "trackValueState", "silentValidate", "recoverValueMissing"] },
    ],
    "SUBMIT.INVALID": {
      actions: ["markSubmitAttempted", "commitValidation", "focusIfFirstInvalid"],
    },
    VALIDATE: {
      actions: ["forceDirty", "commitValidation"],
    },
    "VALIDATE.RESOLVE": {
      guard: "isCurrentValidation",
      actions: ["applyAsyncValidation"],
    },
    "ERRORS.CLEAR": {
      actions: ["clearValidation"],
    },
    RESET: {
      actions: ["resetField"],
    },
    "FORM.SUBMIT": {
      actions: ["restoreExternalErrors"],
    },
  },

  states: {
    idle: {},
  },

  implementations: {
    guards: {
      isCurrentValidation: ({ refs, event }) => event.seq === refs.get("seq"),
      isValueUnchanged: ({ refs, event }) => event.key === refs.get("valueKey"),
      shouldCommit: ({ prop, context, event }) =>
        shouldCommit({
          mode: prop("validationMode"),
          submitAttempted: context.get("submitAttempted"),
          eventType: event.type,
        }),
    },

    effects: {
      trackControls(params) {
        const { context, refs, scope, send, prop } = params
        const getEls = () => dom.getControlEls(scope, prop("target"))

        return whenNode(
          () => dom.getRootEl(scope),
          (rootEl) => {
            if (refs.get("initialKey") == null) {
              const snapshot = getControlsSnapshot(getEls())
              refs.set("initialKey", snapshot.key)
              refs.set("valueKey", snapshot.key)
              context.set("filled", snapshot.filled)
            }

            silentValidate(params)

            const isControl = (target: EventTarget | null) => getEls().some((el) => el === target)

            const onValueEvent = (event: Event) => {
              if (!isControl(getEventTarget(event))) return
              send({ type: "CONTROL.CHANGE", ...getControlsSnapshot(getEls()) })
            }

            const onInvalid = (event: Event) => {
              const target = getEventTarget<dom.FieldControlElement>(event)
              if (!isControl(target)) return
              // preventing the browser bubble also cancels its focus, so the field moves focus itself
              const focus = !event.defaultPrevented
              event.preventDefault()
              send({ type: "SUBMIT.INVALID", target, focus })
            }

            const form = rootEl.closest("form")
            const rootNode = rootEl.getRootNode()
            const cleanups = [
              addGlobalEvent(rootNode, "input", onValueEvent),
              addGlobalEvent(rootNode, "change", onValueEvent),
              addGlobalEvent(rootNode, "click", onValueEvent),
              addDomEvent(rootEl, "focusout", onValueEvent),
              addDomEvent(rootEl, "invalid", onInvalid, true),
              form ? addDomEvent(form, "submit", () => send({ type: "FORM.SUBMIT" })) : undefined,
              trackFormControl(rootEl, {
                onFieldsetDisabledChange(disabled) {
                  context.set("fieldsetDisabled", disabled)
                },
                onFormReset() {
                  send({ type: "RESET" })
                },
              }),
            ]
            return () => cleanups.forEach((cleanup) => cleanup?.())
          },
        )
      },

      trackFocus({ context, scope, send }) {
        const doc = scope.getDoc()

        const onFocusIn = (event: FocusEvent) => {
          if (context.get("focused") || !dom.isInsideField(scope, getEventTarget(event))) return
          send({ type: "CONTROL.FOCUS" })
        }

        const onFocusOut = (event: FocusEvent) => {
          if (!context.get("focused") || !dom.isInsideField(scope, getEventTarget(event))) return
          const next = event.relatedTarget as Node | null
          if (next && dom.isInsideField(scope, next)) return
          send({ type: "CONTROL.BLUR" })
        }

        const cleanups = [addDomEvent(doc, "focusin", onFocusIn, true), addDomEvent(doc, "focusout", onFocusOut, true)]
        return () => cleanups.forEach((cleanup) => cleanup())
      },

      trackTextParts({ context, scope }) {
        const sync = () => {
          const errorTextIds = dom.getVisibleErrorTextIds(scope)
          if (!isEqual(context.get("errorTextIds"), errorTextIds)) {
            context.set("errorTextIds", errorTextIds)
          }
          const helperTextIds = dom.getVisibleHelperTextIds(scope)
          if (!isEqual(context.get("helperTextIds"), helperTextIds)) {
            context.set("helperTextIds", helperTextIds)
          }
          context.set("hasLabel", !!scope.getById(dom.getLabelId(scope)))
        }
        sync()
        const getRootEl = () => {
          sync()
          return dom.getRootEl(scope)
        }
        return whenNode(getRootEl, (el) => partsObserver.observe(el, sync), { defer: true })
      },

      trackFieldsetError({ context, scope }) {
        const getFieldsetEl = () => dom.getFieldsetEl(scope)
        const sync = () => {
          const fieldsetEl = getFieldsetEl()
          context.set("fieldsetErrorTextId", fieldsetEl ? dom.getFieldsetErrorTextId(fieldsetEl) : null)
        }
        sync()
        const getObservedEl = () => {
          sync()
          return getFieldsetEl()
        }
        return whenNode(getObservedEl, (el) => partsObserver.observe(el, sync), { defer: true })
      },
    },

    actions: {
      cancelResetFrame({ refs }) {
        refs.get("resetFrame").cancel()
      },
      setFocused({ context }) {
        context.set("focused", true)
      },

      setBlurred({ context }) {
        context.set("focused", false)
        context.set("touched", true)
      },

      trackValueState({ context, refs, event }) {
        refs.set("valueKey", event.key)
        const dirty = event.key !== refs.get("initialKey")
        context.set("dirty", dirty)
        if (dirty) refs.set("markedDirty", true)
        context.set("filled", event.filled)
      },

      silentValidate(params) {
        silentValidate(params)
      },

      recoverValueMissing(params) {
        const { context, event } = params
        const validity = context.get("validity")
        if (!validity || validity.valid || !validity.valueMissing) return

        const controlEl = getValidationTarget(params)
        if (!controlEl) return

        const nextValidity = getValiditySnapshot(controlEl)
        if (!nextValidity.valid) return

        applyValidation(params, { customErrors: [], validity: nextValidity, value: event.value, nativeMessage: "" })
      },

      dismissExternalErrors({ context, prop }) {
        const errors = toErrorArray(prop("errors"))
        if (errors.length > 0) context.set("dismissedErrorsKey", errors.join("\n"))
      },

      restoreExternalErrors({ context }) {
        context.set("dismissedErrorsKey", null)
      },

      focusIfFirstInvalid({ event, scope }) {
        const controlEl: dom.FieldControlElement | null = event.target
        if (!event.focus || !controlEl?.form || getFirstInvalidControl(controlEl.form) !== controlEl) return
        if (!isTabbable(controlEl)) {
          getFirstTabbable(dom.getRootEl(scope))?.focus()
          return
        }
        controlEl.focus()
        if (controlEl.localName === "input") (controlEl as HTMLInputElement).select()
      },

      markSubmitAttempted({ context, refs }) {
        context.set("submitAttempted", true)
        refs.set("markedDirty", true)
      },

      forceDirty({ refs }) {
        refs.set("markedDirty", true)
      },

      commitValidation(params) {
        commitValidation(params)
      },

      applyAsyncValidation(params) {
        const { event } = params
        applyValidation(params, {
          customErrors: toErrorArray(event.result),
          validity: event.validity,
          value: event.value,
          nativeMessage: event.nativeMessage,
        })
      },

      clearValidation(params) {
        clearValidation(params)
      },

      resetField(params) {
        const { context, refs } = params
        clearValidation(params)
        context.set("touched", false)
        context.set("dirty", false)
        context.set("focused", false)
        context.set("submitAttempted", false)
        refs.set("markedDirty", false)
        // form values are restored after the reset event's default action, so measure later
        refs.get("resetFrame").request(() => {
          const snapshot = getControlsSnapshot(getControlEls(params))
          refs.set("valueKey", snapshot.key)
          context.set("dirty", snapshot.key !== refs.get("initialKey"))
          context.set("filled", snapshot.filled)
          silentValidate(params)
        })
      },
    },
  },
})

function commitValidation(params: FieldParams) {
  const { prop, context, refs, send } = params

  const els = getControlEls(params)
  // clear the previous custom error so the native snapshot is untainted
  clearCustomError(params)

  const controlEl = getValidationTarget(params)
  if (!controlEl) return

  let validity = getValiditySnapshot(controlEl)
  if (!refs.get("markedDirty") && !context.get("dirty")) {
    validity = suppressValueMissing(validity)
  }

  const value = getControlsSnapshot(els).value
  const nativeMessage = validity.valid ? "" : controlEl.validationMessage

  const seq = refs.get("seq") + 1
  refs.set("seq", seq)

  const result = prop("validate")?.({ value, validity, formValues: getFormValues(controlEl) })

  if (isPromise(result)) {
    context.set("validating", true)
    result.then(
      (resolved) => send({ type: "VALIDATE.RESOLVE", seq, result: resolved, validity, value, nativeMessage }),
      (error) => {
        send({ type: "VALIDATE.RESOLVE", seq, result: null, validity, value, nativeMessage })
        queueMicrotask(() => {
          throw error
        })
      },
    )
    return
  }

  applyValidation(params, { customErrors: toErrorArray(result), validity, value, nativeMessage })
}

interface ApplyOptions {
  customErrors: string[]
  validity: ValiditySnapshot
  value: string
  nativeMessage: string
}

function applyValidation(params: FieldParams, options: ApplyOptions) {
  const { context, prop } = params
  const { errors, validity } = resolveValidation(options)

  // mirror custom errors so native `:invalid` and submit gating agree
  if (options.customErrors.length > 0) {
    setCustomError(params, getValidationTarget(params), options.customErrors)
  }

  const changed = context.get("validity")?.valid !== validity.valid || !isEqual(context.get("errors"), errors)

  context.set("validating", false)
  context.set("validity", validity)
  context.set("errors", errors)

  if (changed) {
    prop("onValidityChange")?.({ valid: validity.valid, errors, validity, value: options.value })
  }
}

/**
 * Runs custom validation and mirrors the result into `setCustomValidity` without
 * committing it to context. Keeps native `:invalid` and submit gating in sync
 * while the error stays hidden until the mode's commit point.
 */
function silentValidate(params: FieldParams) {
  const { prop, refs } = params
  const validate = prop("validate")
  if (!validate) return

  const els = getControlEls(params)
  clearCustomError(params)

  const controlEl = getValidationTarget(params)
  if (!controlEl) return

  const validity = getValiditySnapshot(controlEl)
  const value = getControlsSnapshot(els).value

  const seq = refs.get("seq") + 1
  refs.set("seq", seq)

  const apply = (result: ValidateResult) => {
    if (refs.get("seq") !== seq) return
    setCustomError(params, controlEl, toErrorArray(result))
  }

  const result = validate({ value, validity, formValues: getFormValues(controlEl) })
  if (isPromise(result)) {
    result.then(apply, () => apply(null))
  } else {
    apply(result)
  }
}

function clearValidation(params: FieldParams) {
  const { context, refs } = params
  // invalidate any in-flight async validation
  refs.set("seq", refs.get("seq") + 1)
  context.set("validating", false)
  context.set("errors", [])
  context.set("validity", null)
  clearCustomError(params)
}

function setCustomError(params: FieldParams, controlEl: dom.FieldControlElement | null, errors: string[]) {
  clearCustomError(params)
  if (!controlEl || errors.length === 0) return
  const message = errors.join(" ")
  controlEl.setCustomValidity(message)
  params.refs.set("customError", { controlEl, message })
}

// The control can have an error of its own, like a date picker's for text that isn't a date
function clearCustomError({ refs }: FieldParams) {
  const customError = refs.get("customError")
  if (!customError) return
  clearCustomValidity(customError.controlEl, customError.message)
  refs.set("customError", null)
}

function getControlEls(params: Pick<FieldParams, "scope" | "prop">) {
  return dom.getControlEls(params.scope, params.prop("target"))
}

function getValidationTarget(params: Pick<FieldParams, "scope" | "prop">) {
  return getRepresentativeControl(getControlEls(params))
}

function isPromise(value: unknown): value is Promise<ValidateResult> {
  return typeof value === "object" && value !== null && "then" in value
}
