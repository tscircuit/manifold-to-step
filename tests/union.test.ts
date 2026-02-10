import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("union renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const sphere = Manifold.sphere(5, 16)
  const translated = sphere.translate([5, 5, 5])
  const result = cube.add(translated)
  const stepData = manifoldToStep(result)
  cube.delete()
  sphere.delete()
  translated.delete()
  result.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "union")
}, 30000)
