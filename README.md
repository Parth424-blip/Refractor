# Liquid Glass — v0.3.0 rendering lab

An original React primitive for refractive glass surfaces. This is an AI-assisted prototype, not a published npm package or an implementation of a proprietary UI.

## Try locally

Use a supported Node.js LTS version (20.19+ or 22.12+ recommended).
```sh
npm install
npm run dev
```
Open the URL in the terminal. Choose a material, inspect the Grid, drag the preview using its handle (or focus it and use arrow keys), and try different component examples. Uploading an image uses a local browser object URL; nothing is sent to a server. The generated JSX includes only overrides to the selected preset.

## Use in your own React code
```tsx
import { LiquidGlass } from './src';

<LiquidGlass preset="clear">
  <button>Get started</button>
</LiquidGlass>
```

All previous visual props remain supported:
```tsx
<LiquidGlass preset="smoked" radius={32} opacity={0.22} lightAngle={135}>
  <YourContent />
</LiquidGlass>
```
Explicit properties override the chosen preset. The default material is frosted, preserving the original v0.1 settings. The wrapper forwards normal div attributes. Use padding on your child and wrapper style for layout.

### Props

| Property | Type / range | Effect |
| --- | --- | --- |
| preset | clear, frosted, smoked, iridescent | Material defaults |
| radius | number, 0–300 CSS px | Rounded corners |
| blur | number, 0–60 CSS px | Background softening |
| distortion | number, 0–100 CSS px | SVG displacement scale; limited for small components |
| edge | number, 1–100 CSS px | Refraction band; limited on small components |
| opacity | number, 0–1 | Tint layer opacity |
| saturation | number, 0–3 | Color saturation |
| tint | CSS color | Glass material color |
| highlight | number, 0–1 | Rim light intensity |
| lightAngle | number, 0–360 degrees | Directional rim and gradient |
| shadow | boolean | Outer shadow |
| refraction | auto or off | Force a frost-only fallback with off |

The iridescent preset is a tinted, saturated stylistic approximation, not wavelength-dependent spectral dispersion.

## Check and build
```sh
npm run check
npm test
npm run build
npm run build:playground
```

The package build targets ESM and CJS with declaration files. React is a peer dependency. No additional runtime dependencies. Source files are in src/ and playground/. The generated dist/ files are not intended for editing.

The standalone liquid-glass-playground-v0.3.html can be opened directly in a browser without installing dependencies.

## Known limits and test recommendations

- SVG URL backdrop filters vary by browser. The separate basic frost layer remains even when the SVG filter is not supported; syntax probing is not proof of actual optical rendering. Browsers without backdrop-filter support retain tint and rim. Use refraction="off" for a predictable blur-only surface when supported.
- The effect simulates 2D edge displacement; it is not physically accurate refraction, chromatic dispersion, or ray tracing. It needs a visible background.
- A strong displacement can still produce optical artifacts; compare v0.1 and v0.2 with the Grid scene, especially narrow buttons.
- Test many simultaneous surfaces, resize behavior, mobile, image upload, pointer drag, keyboard navigation, color contrast, and clipboard copy in target browsers before release.
- A strict Content Security Policy may block the data URL for the displacement map.
- The package name is a placeholder and package.json is private to prevent accidental publication.

## v0.3 playground updates

Live preset thumbnails use the same LiquidGlass implementation as the main preview. The Photo scene uses a bundled AI-generated landscape asset, and the Liquid glass / Frost only comparison keeps all other material settings equal while disabling optical refraction. The comparison is preview-only: it does not modify generated JSX. The advanced refraction toggle still changes the generated code.

See RELEASE-CHECKLIST.md for browser testing and publication steps.
# Refractor
# Refractor
