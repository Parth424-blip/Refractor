export interface GlassMaterial {
  blur: number;
  distortion: number;
  edge: number;
  opacity: number;
  saturation: number;
  radius: number;
  tint: string;
  highlight: number;
  lightAngle: number;
}

/** Frosted preserves the visual defaults of v0.1. */
export const glassPresets = {
  clear: { blur: 1, distortion: 38, edge: 20, opacity: .06, saturation: 1.13, radius: 28, tint: '#ffffff', highlight: .85, lightAngle: 135 },
  frosted: { blur: 6, distortion: 26, edge: 24, opacity: .15, saturation: 1.25, radius: 28, tint: '#ffffff', highlight: .65, lightAngle: 135 },
  smoked: { blur: 5, distortion: 24, edge: 20, opacity: .35, saturation: 1.15, radius: 26, tint: '#171c2b', highlight: .55, lightAngle: 135 },
  iridescent: { blur: 2, distortion: 34, edge: 20, opacity: .14, saturation: 1.6, radius: 28, tint: '#c5b4ff', highlight: .9, lightAngle: 145 },
} as const satisfies Record<string, GlassMaterial>;

export type GlassPreset = keyof typeof glassPresets;
export const defaultPreset: GlassPreset = 'frosted';

export function resolveMaterial(preset: GlassPreset = defaultPreset, overrides: Partial<GlassMaterial> = {}): GlassMaterial {
  const material: GlassMaterial = { ...(glassPresets[preset] ?? glassPresets[defaultPreset]) };
  for (const key of Object.keys(material) as (keyof GlassMaterial)[]) {
    const value = overrides[key];
    if (value !== undefined) Object.assign(material, { [key]: value });
  }
  return material;
}
