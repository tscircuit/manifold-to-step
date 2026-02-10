import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("translate renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const translated = cube.translate([5, 5, 5])
  const stepData = manifoldToStep(translated)
  cube.delete()
  translated.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "translate")
}, 30000)
