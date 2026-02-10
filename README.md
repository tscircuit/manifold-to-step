# manifold-to-step

Convert [manifold-3d](https://github.com/elalish/manifold) objects to STEP files.

## Installation

```bash
npm install manifold-to-step manifold-3d
```

## Usage

```ts
import Module from "manifold-3d"
import { manifoldToStep } from "manifold-to-step"
import fs from "fs"

const wasm = await Module()
wasm.setup()
const { Manifold } = wasm
```

### Primitives

```ts
const cube = Manifold.cube([10, 10, 10], true)
fs.writeFileSync("cube.step", manifoldToStep(cube))
```

![cube](tests/__snapshots__/cube.snap.png)

```ts
const sphere = Manifold.sphere(5, 16)
fs.writeFileSync("sphere.step", manifoldToStep(sphere))
```

![sphere](tests/__snapshots__/sphere.snap.png)

```ts
const cylinder = Manifold.cylinder(10, 5)
fs.writeFileSync("cylinder.step", manifoldToStep(cylinder))
```

![cylinder](tests/__snapshots__/cylinder.snap.png)

```ts
const cuboid = Manifold.cube([10, 5, 3], true)
fs.writeFileSync("cuboid.step", manifoldToStep(cuboid))
```

![cuboid](tests/__snapshots__/cuboid.snap.png)

### Transforms

```ts
const translated = cube.translate([5, 5, 5])
fs.writeFileSync("translated.step", manifoldToStep(translated))
```

![translate](tests/__snapshots__/translate.snap.png)

### Colors

```ts
fs.writeFileSync("red-cube.step", manifoldToStep({ manifold: cube, color: [1, 0, 0] }))
```

![colorize](tests/__snapshots__/colorize.snap.png)

### Boolean Operations

```ts
const union = cube.add(sphere)
fs.writeFileSync("union.step", manifoldToStep(union))
```

![union](tests/__snapshots__/union.snap.png)

```ts
const subtracted = cube.subtract(sphere)
fs.writeFileSync("subtract.step", manifoldToStep(subtracted))
```

![subtract](tests/__snapshots__/subtract.snap.png)

```ts
const intersected = cube.intersect(sphere)
fs.writeFileSync("intersect.step", manifoldToStep(intersected))
```

![intersect](tests/__snapshots__/intersect.snap.png)

### Multiple Colored Parts

```ts
fs.writeFileSync("multi.step", manifoldToStep([
  { manifold: cube, color: [1, 0, 0] },
  { manifold: sphere.translate([15, 0, 0]), color: [0, 0, 1] },
]))
```

![multi](tests/__snapshots__/multi.snap.png)

```ts
// Clean up WASM objects
cube.delete()
sphere.delete()
```
