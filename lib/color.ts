import {
  ColourRgb,
  FillAreaStyle,
  FillAreaStyleColour,
  PresentationStyleAssignment,
  type Ref,
  type Repository,
  StyledItem,
  SurfaceSideStyle,
  SurfaceStyleFillArea,
  SurfaceStyleUsage,
  type Entity,
} from "stepts"

/**
 * Build the STEP color chain and return a StyledItem ref.
 * Chain: ColourRgb → FillAreaStyleColour → FillAreaStyle → SurfaceStyleFillArea
 *        → SurfaceSideStyle → SurfaceStyleUsage → PresentationStyleAssignment → StyledItem
 */
const normalizeChannel = (value: number | undefined): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0.8
  }
  return Math.min(1, Math.max(0, value))
}

export function applyColorChain(
  repo: Repository,
  item: Ref<Entity>,
  color: number[],
): Ref<StyledItem> {
  const r = normalizeChannel(color[0])
  const g = normalizeChannel(color[1])
  const b = normalizeChannel(color[2])

  const colourRgb = repo.add(new ColourRgb("", r, g, b))
  const fillColour = repo.add(new FillAreaStyleColour("", colourRgb))
  const fillStyle = repo.add(new FillAreaStyle("", [fillColour]))
  const surfaceFill = repo.add(new SurfaceStyleFillArea(fillStyle))
  const sideStyle = repo.add(new SurfaceSideStyle("", [surfaceFill]))
  const styleUsage = repo.add(new SurfaceStyleUsage(".BOTH.", sideStyle))
  const presentationStyle = repo.add(
    new PresentationStyleAssignment([styleUsage]),
  )
  return repo.add(new StyledItem("", [presentationStyle], item))
}
