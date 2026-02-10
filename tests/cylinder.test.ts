import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("cylinder renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cylinder = Manifold.cylinder(10, 5)
  const stepData = manifoldToStep(cylinder)
  cylinder.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "cylinder")
}, 30000)
