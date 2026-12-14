// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { expect, test } from "vitest"
import { connect } from "../src/color-picker.connect"
import { machine } from "../src/color-picker.machine"

const normalizeProps = createNormalizer((props) => props) as any

test("the api exposes the machine id, to pass as a nested popup's parentId", () => {
  const { api } = startMachine({
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: { id: "picker" },
  })
  expect(api().id).toBe("picker")
})
