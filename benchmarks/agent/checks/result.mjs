// Reads a run result by a component's sections and label, like "General › Visibility", now that it's keyed by ref.
const pathOf = (item) => [...(item.sections ?? []), item.label ?? item.kind].join(" › ")

export const valueAt = (result, path) => Object.values(result.values).find((item) => pathOf(item) === path)?.value

export const changeAt = (result, path) => result.changed.find((change) => pathOf(change) === path)

export const movedTo = (result, label) => result.moved?.find((place) => place.label === label)?.row

export const removedLabels = (result) => (result.removed ?? []).map((place) => place.label)
