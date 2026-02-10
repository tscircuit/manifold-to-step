import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("subtract renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const sphere = Manifold.sphere(7, 16)
  const result = cube.subtract(sphere)
  const stepData = manifoldToStep(result)
  cube.delete()
  sphere.delete()
  result.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "subtract")
}, 30000)
