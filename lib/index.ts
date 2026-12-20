import type { Manifold, Mesh } from "manifold-3d"
import {
  AdvancedBrepShapeRepresentation,
  ApplicationContext,
  ApplicationProtocolDefinition,
  Axis2Placement3D,
  CartesianPoint,
  ClosedShell,
  Direction,
  ManifoldSolidBrep,
  ProductContext,
  Product,
  ProductDefinition,
  ProductDefinitionContext,
  ProductDefinitionFormation,
  ProductDefinitionShape,
  type Ref,
  Repository,
  ShapeDefinitionRepresentation,
  Unknown,
} from "stepts"
import { geom3ToBrep } from "./geom3-to-brep.ts"
import { applyColorChain } from "./color.ts"

export interface ManifoldPart {
  manifold: Manifold
  color?: number[]
}

interface MeshGeometry {
  polygons: Array<{ vertices: [number, number, number][] }>
  color?: number[]
}

/** Snap near-zero floats to exactly 0 to avoid scientific notation in STEP output */
function snapZero(v: number): number {
  return Math.abs(v) < 1e-10 ? 0 : v
}

function readFiniteVertex(
  verts: Float32Array,
  vertexIndex: number,
  stride: number,
): [number, number, number] | null {
  const base = vertexIndex * stride
  if (base < 0 || base + 2 >= verts.length) {
    return null
  }
  const x = verts[base]!
  const y = verts[base + 1]!
  const z = verts[base + 2]!
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return null
  }
  return [snapZero(x), snapZero(y), snapZero(z)]
}

function meshToPolygons(
  mesh: Mesh,
): Array<{ vertices: [number, number, number][] }> {
  const stride = mesh.numProp
  if (!Number.isInteger(stride) || stride < 3) {
    return []
  }
  const verts = mesh.vertProperties
  const tris = mesh.triVerts
  const polygons: Array<{ vertices: [number, number, number][] }> = []

  for (let i = 0; i + 2 < tris.length; i += 3) {
    const v0 = readFiniteVertex(verts, tris[i]!, stride)
    const v1 = readFiniteVertex(verts, tris[i + 1]!, stride)
    const v2 = readFiniteVertex(verts, tris[i + 2]!, stride)
    if (!v0 || !v1 || !v2) continue
    polygons.push({
      vertices: [v0, v1, v2],
    })
  }

  return polygons
}

function normalizeInput(
  input: Manifold | ManifoldPart | ManifoldPart[],
): ManifoldPart[] {
  if (Array.isArray(input)) {
    return input
  }
  if ("manifold" in input) {
    return [input]
  }
  return [{ manifold: input }]
}

export function manifoldToStep(
  input: Manifold | ManifoldPart | ManifoldPart[],
): string {
  const repo = new Repository()
  const parts = normalizeInput(input)

  const geometries: MeshGeometry[] = parts.map((part) => {
    const mesh = part.manifold.getMesh()
    return {
      polygons: meshToPolygons(mesh),
      color: part.color,
    }
  })

  // Product structure
  const appContext = repo.add(
    new ApplicationContext(
      "core data for automotive mechanical design processes",
    ),
  )
  repo.add(
    new ApplicationProtocolDefinition(
      "international standard",
      "automotive_design",
      2000,
      appContext,
    ),
  )
  const productContext = repo.add(
    new ProductContext("", appContext, "mechanical"),
  )
  const product = repo.add(new Product("shape", "shape", "", [productContext]))
  const productDefContext = repo.add(
    new ProductDefinitionContext("part definition", appContext, "design"),
  )
  const productDefFormation = repo.add(
    new ProductDefinitionFormation("", "", product),
  )
  const productDef = repo.add(
    new ProductDefinition("design", "", productDefFormation, productDefContext),
  )
  const productDefShape = repo.add(
    new ProductDefinitionShape("", "", productDef),
  )

  // Units context
  const lengthUnit = repo.add(
    new Unknown("", [
      "( LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.) )",
    ]),
  )
  const angleUnit = repo.add(
    new Unknown("", [
      "( NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.) )",
    ]),
  )
  const solidAngleUnit = repo.add(
    new Unknown("", [
      "( NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT() )",
    ]),
  )
  const uncertainty = repo.add(
    new Unknown("UNCERTAINTY_MEASURE_WITH_UNIT", [
      "LENGTH_MEASURE(1.E-07)",
      `${lengthUnit}`,
      "'distance_accuracy_value'",
      "'confusion accuracy'",
    ]),
  )
  const geomContext = repo.add(
    new Unknown("", [
      `( GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${uncertainty})) GLOBAL_UNIT_ASSIGNED_CONTEXT((${lengthUnit},${angleUnit},${solidAngleUnit})) REPRESENTATION_CONTEXT('Context #1','3D Context with TORTURE://UNITS') )`,
    ]),
  )

  const origin = repo.add(new CartesianPoint("", 0, 0, 0))
  const zDir = repo.add(new Direction("", 0, 0, 1))
  const xDir = repo.add(new Direction("", 1, 0, 0))
  const placement = repo.add(new Axis2Placement3D("", origin, zDir, xDir))

  const shapeItems: Ref<any>[] = [placement]
  const colorItems: Ref<any>[] = []

  for (const geom of geometries) {
    if (!geom?.polygons || geom.polygons.length === 0) continue

    const faces = geom3ToBrep(repo, geom)
    if (faces.length === 0) continue

    const shell = repo.add(new ClosedShell("", faces))
    const solid = repo.add(new ManifoldSolidBrep("", shell))
    shapeItems.push(solid)

    // Apply color if present
    if (geom.color && Array.isArray(geom.color) && geom.color.length >= 3) {
      const styledItem = applyColorChain(repo, solid, geom.color)
      colorItems.push(styledItem)
    }
  }

  const shapeRep = repo.add(
    new AdvancedBrepShapeRepresentation("", shapeItems, geomContext),
  )
  repo.add(new ShapeDefinitionRepresentation(productDefShape, shapeRep))

  // If we have colored items, add MechanicalDesignGeometricPresentationRepresentation
  if (colorItems.length > 0) {
    repo.add(
      new Unknown("MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION", [
        "''",
        `(${colorItems.join(",")})`,
        `${geomContext}`,
      ]),
    )
  }

  return repo.toPartFile({ name: "shape.step" })
}
