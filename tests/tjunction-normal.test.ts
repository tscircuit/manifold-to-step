import { expect, test } from "bun:test"
import { Repository } from "stepts"
import { geom3ToBrep } from "../lib/geom3-to-brep"

test("preserves true face plane normal when splitTJunctions splits the first edge", () => {
  const repo = new Repository()
  const faces = geom3ToBrep(repo, {
    polygons: [
      {
        vertices: [
          [5, 0, 0],
          [5, 0, 10],
          [5, 10, 0],
        ],
      },
      {
        vertices: [
          [5, 0, 0],
          [5, 0, 5],
          [0, 0, 5],
        ],
      },
    ],
  })

  expect(faces).toHaveLength(2)
  const step = repo.toPartFile({ name: "tjunction.step" })
  expect(step).toContain("DIRECTION('',(-1.,0.,0.))")
})
