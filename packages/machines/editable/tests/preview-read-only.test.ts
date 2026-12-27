import { createNormalizer } from "@zag-js/types"
import { expect, test } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as editable from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const getPreviewProps = (props: Partial<editable.Props>) => {
  const service = new VanillaMachine(editable.machine, { id: "editable", ...props })
  return editable.connect(service.service, normalizeProps).getPreviewProps()
}

test("the preview has data-readonly only when the editable is read-only", () => {
  expect(getPreviewProps({ readOnly: true })).toHaveProperty("data-readonly", "")
  expect(getPreviewProps({ disabled: true })).not.toHaveProperty("data-readonly", "")
  expect(getPreviewProps({ disabled: true })).toHaveProperty("data-disabled", "")
})
