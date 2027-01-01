# Refract

**Shape the light.**

A lightweight React component for creating customizable,
refractive glass surfaces with a simple, preset-first API.

[Live Playground](https://refractor2.netlify.app/)

---

## Overview

Refract makes it easier to bring sophisticated glass effects
into React applications without manually configuring complex
SVG filters or relying on heavy animation libraries.

Wrap your content, choose a material preset, and customize
the effect when you need more control.

## Features

- SVG-based background refraction
- Four customizable material presets
- Directional lighting and edge highlights
- Adjustable blur, tint, saturation and transparency
- Support for arbitrary React children
- TypeScript support
- No additional runtime dependencies
- Frosted glass fallback
- Interactive playground with live JSX generation

## Getting Started

Refract is currently an experimental library available
through its GitHub repository. npm publication is planned
for a future release.

Clone the repository:

```bash
git clone https://github.com/Parth424-blip/Refractor.git
cd Refractor
npm install
npm run dev
```

## Basic Usage

```tsx
import { LiquidGlass } from './src';

<LiquidGlass preset="clear">
  <button>Get started</button>
</LiquidGlass>
```

## Material Presets

| Preset | Description |
| --- | --- |
| Clear | Transparent glass with pronounced refraction |
| Frosted | Soft blur with subtle optical distortion |
| Smoked | Darker glass with directional highlights |
| Iridescent | Tinted glass with increased saturation |

Every preset can be customized by overriding individual
properties.

```tsx
<LiquidGlass
  preset="smoked"
  radius={32}
  opacity={0.25}
  lightAngle={135}
>
  <YourComponent />
</LiquidGlass>
```

## Component API

| Property | Type | Description |
| --- | --- | --- |
| preset | string | Material preset |
| blur | number | Background blur in pixels |
| distortion | number | Displacement intensity |
| edge | number | Width of the refraction region |
| opacity | number | Tint opacity, from 0 to 1 |
| saturation | number | Background saturation |
| radius | number | Border radius in pixels |
| tint | string | Custom CSS color |
| highlight | number | Highlight intensity, from 0 to 1 |
| lightAngle | number | Direction of lighting in degrees |
| shadow | boolean | Enables the outer shadow |
| refraction | 'auto' or 'off' | Controls optical displacement |

## Interactive Playground

The playground provides a visual environment for exploring
and customizing glass materials.

- Switch between material presets.
- Adjust individual rendering properties.
- Preview cards, buttons, navigation bars and menus.
- Experiment with different backgrounds or upload an image.
- Drag components to examine background refraction.
- Compare refractive glass with a frost-only surface.
- Copy the generated React JSX.

[Explore the playground](https://refractor2.netlify.app/)

## How It Works

Refract combines SVG displacement filters, dynamically
generated displacement maps, backdrop filtering and layered
highlights.

The displacement map is calculated using the component's
dimensions and rounded-rectangle geometry. ResizeObserver
allows the map to update when the component changes size.

The visual layers remain separate from the component's
children, keeping content sharp and interactive.

## Browser Compatibility

SVG-based backdrop refraction is browser-dependent.
Refract provides a basic glass fallback when the advanced
effect is unavailable.

The rendering engine is an experimental approximation
of optical refraction rather than a physically accurate
simulation. Cross-browser validation is ongoing.

## Development

```bash
npm run dev
npm run check
npm test
npm run build
npm run build:playground
```

## Tech Stack

- React
- TypeScript
- Vite
- SVG Filters
- Canvas API
- CSS Backdrop Filters
- ResizeObserver

## Project Status

Refract is currently in its experimental development phase.

- [x] Core rendering engine
- [x] Material presets
- [x] Interactive playground
- [x] Public deployment
- [ ] Comprehensive cross-browser testing
- [ ] Performance optimization
- [ ] npm publication

## Author

Built by [Parth Tiwari](https://github.com/Parth424-blip).

Refract is an AI-assisted design engineering project exploring
the intersection of frontend development, visual design and
developer experience.
