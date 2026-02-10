import { test, expect } from "bun:test"
import Module from "manifold-3d"
import { manifoldToStep } from "../lib"

test("multi colored parts renders correctly", async () => {
  const wasm = await Module()
  wasm.setup()
  const { Manifold } = wasm

  const cube = Manifold.cube([10, 10, 10], true)
  const sphere = Manifold.sphere(5, 16)
  const translatedSphere = sphere.translate([15, 0, 0])
  const stepData = manifoldToStep([
    { manifold: cube, color: [1, 0, 0] },
    { manifold: translatedSphere, color: [0, 0, 1] },
  ])
  cube.delete()
  sphere.delete()
  translatedSphere.delete()

  await expect(stepData).toMatchStepSnapshot(import.meta.path, "multi")
}, 30000)
