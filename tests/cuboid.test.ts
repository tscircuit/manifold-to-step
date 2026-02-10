import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("cuboid renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cuboid = Manifold.cube([10, 5, 3], true)
  const stepData = manifoldToStep(cuboid)
  cuboid.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "cuboid")
}, 30000)
