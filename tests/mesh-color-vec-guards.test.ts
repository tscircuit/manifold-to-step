import { describe, expect, test } from "bun:test"
import type { Manifold } from "manifold-3d"
import { Repository } from "stepts"
import { applyColorChain } from "../lib/color"
import { manifoldToStep } from "../lib/index"
import { applyTransform, normalize } from "../lib/vec-math"

describe("manifoldToStep mesh guards", () => {
  test("ignores truncated trailing triangle indices and non-finite coordinates", () => {
    // 1 valid tetrahedron plus trailing truncated/non-finite triangles
    const fakeManifold = {
      getMesh: () => ({
        numProp: 3,
        vertProperties: new Float32Array([
          0,
          0,
          0,
          10,
          0,
          0,
          0,
          10,
          0,
          0,
          0,
          10,
          Number.NaN,
          0,
          0,
        ]),
        // 4 valid faces + 1 NaN vertex face + 2 trailing truncated indices
        triVerts: new Uint32Array([
          0, 2, 1, 0, 1, 3, 1, 2, 3, 2, 0, 3, 4, 0, 1, 0, 1,
        ]),
      }),
    } as unknown as Manifold

    const step = manifoldToStep(fakeManifold)
    expect(step).not.toContain("NaN")
    expect(step).not.toContain("Infinity")
    expect(step).toContain("MANIFOLD_SOLID_BREP")
  })
})

describe("applyColorChain", () => {
  test("clamps out-of-range channels to [0, 1] and defaults non-finite channels to 0.8", () => {
    const repo = new Repository()
    const dummyRef = { id: 1, toString: () => "#1" } as any
    applyColorChain(repo, dummyRef, [-0.5, 2.5, Number.NaN])
    const step = repo.toPartFile({ name: "color.step" })

    expect(step).not.toContain("NaN")
    expect(step).toContain("COLOUR_RGB('',0,1,0.8)")
  })
})

describe("vec-math guards", () => {
  test("normalize returns finite unit fallback for Infinity and NaN vectors", () => {
    expect(normalize([Number.POSITIVE_INFINITY, 0, 0])).toEqual([0, 0, 1])
    expect(normalize([Number.NaN, 1, 0])).toEqual([0, 0, 1])
  })

  test("applyTransform avoids dividing by non-finite projective w", () => {
    const matrix = [
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      Number.POSITIVE_INFINITY,
    ]
    const result = applyTransform([1, 2, 3], matrix)
    expect(result).toEqual([1, 2, 3])
  })
})
