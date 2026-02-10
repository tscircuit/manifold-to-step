import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("cube renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const stepData = manifoldToStep(cube)
  cube.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "cube")
}, 30000)
