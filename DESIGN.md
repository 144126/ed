# 54 // architectural monograph

A pure aesthetics showcase for 54.red9.me: five interactive studies in geometry,
typography, physics, and archival print. The page is a monograph, not a sales site.

## 1. Atmosphere

Dark-first, print-gallery restraint. The composition is built from straight lines,
hairline frames, tabular telemetry, and generous negative space. Depth comes from
contrast, hatching, and motion, never from shadows or rounded cards.

One law above all: **zero curves**. Every corner is square or cut at 45 degrees.

## 2. Polarity

Two complete themes, switched from the rail and remembered in `localStorage`.

### Obsidian (default)

- `--bg`: `#070708`
- `--surface`: `#101012`
- `--surface-2`: `#17171b`
- `--fg`: `#f3f1ec`
- `--fg-muted`: `#a3a099`
- `--fg-dim`: `#7d7a73`
- `--line`: `rgba(243, 241, 236, 0.14)`
- `--line-strong`: `rgba(243, 241, 236, 0.34)`
- `--accent`: `#ff4338` (signal red9)
- `--accent-ink`: `#070708`
- `--chroma-cyan`: `#26d8ff`

### Paper

- `--bg`: `#f2efe9`
- `--surface`: `#e8e4dc`
- `--surface-2`: `#ddd8ce`
- `--fg`: `#0a0a0b`
- `--fg-muted`: `#4a4843`
- `--fg-dim`: `#625f58`
- `--line`: `rgba(10, 10, 11, 0.14)`
- `--line-strong`: `rgba(10, 10, 11, 0.36)`
- `--accent`: `#c81e14`
- `--accent-ink`: `#f2efe9`
- `--chroma-cyan`: `#007ea7`

Contrast is measured in the colour plate and labelled AA or AAA.

## 3. Typography

- **Sans / display**: Geist Variable
- **Mono / telemetry**: Geist Mono Variable

Type is architectural: tight display tracking, tabular numerals, lowercase labels,
and a live variable specimen. The specimen's blueprint overlay exposes cap height,
x-height, baseline, descender, and a 45 degree axis.

## 4. Geometry

- Zero border radius everywhere.
- `.cut` chamfers opposite corners with one clip-path variable (`--cut-sm`, `--cut`, `--cut-lg`).
- `.frame` is a two-layer hairline: outer line, inner surface.
- `.hatch` and `.hatch-band` are 45 degree architectural hatching.
- `.slant` is a parallelogram for tabs and tags.

## 5. Plates

1. **Opening monolith** - pointer-reactive diagonal interference field with live angle,
   velocity, and depth telemetry.
2. **Chromatic field** - canvas halftone/interference stage with ripple, lattice, horizon,
   and vortex modes, density and shear controls, 12 fps "twos" cadence, and CMYK split.
3. **Type as architecture** - editable specimen with weight, tracking, diagonal slice,
   presets, and an optical blueprint.
4. **Chamfer physics** - 24-facet spring lattice with damped impulse waves and telemetry.
5. **Selected works** - the real archive in museum matting, with filter tabs and a
   full-frame dialog inspector.
6. **Colour & silence** - polarity tokens, measured contrast, closing aphorism, colophon.

## 6. Layout

- Fixed 56px rail with plate index, section nav, and polarity switch.
- Content max: 1440px.
- Section rhythm: `py-20` mobile, `py-28` desktop.
- 12-column desktop grids; single column below `lg`.
- Every interactive target is at least 44px.

## 7. Motion

- Canvas studies are the motion. UI transitions are short and mechanical.
- `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`.
- Pointer physics use spring integration with damping, not CSS keyframes.
- `prefers-reduced-motion` stops animation loops and leaves static, steppable frames.

## 8. Anti-patterns

- No rounded corners, shadows, glass, or gradient decoration.
- No sales copy, pricing, or service funnel.
- No colour outside the polarity palette and the red9 signal.
- No motion that ignores reduced-motion settings.
