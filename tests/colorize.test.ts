import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("colorize renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const stepData = manifoldToStep({ manifold: cube, color: [1, 0, 0] })
  cube.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "colorize")
}, 30000)
