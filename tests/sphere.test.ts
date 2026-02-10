import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("sphere renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const sphere = Manifold.sphere(5, 16)
  const stepData = manifoldToStep(sphere)
  sphere.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "sphere")
}, 30000)
