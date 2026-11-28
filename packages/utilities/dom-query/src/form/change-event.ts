const INTERNAL_CHANGE_EVENT = Symbol.for("zag.changeEvent")

type InternalChangeEventProps = { [INTERNAL_CHANGE_EVENT]?: boolean }

export function isInternalChangeEvent<T extends Event>(e: T): e is T & InternalChangeEventProps {
  return Object.prototype.hasOwnProperty.call(e, INTERNAL_CHANGE_EVENT)
}

export function markAsInternalChangeEvent<T extends Event>(event: T): T & InternalChangeEventProps {
  if (isInternalChangeEvent(event)) return event
  Object.defineProperty(event, INTERNAL_CHANGE_EVENT, { value: true })
  return event
}
