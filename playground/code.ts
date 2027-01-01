import {glassPresets, type GlassMaterial, type GlassPreset} from '../src';

export function generateJSX(preset: GlassPreset, material: GlassMaterial, refraction: boolean) {
  const overrides = (Object.keys(material) as (keyof GlassMaterial)[])
    .filter(key => material[key] !== glassPresets[preset][key])
    .map(key => '  ' + key + '=' + (typeof material[key] === 'string' ? JSON.stringify(material[key]) : '{' + material[key] + '}'));
  if (!refraction) overrides.push('  refraction="off"');
  const opening = overrides.length
    ? '<LiquidGlass preset="' + preset + '"\n' + overrides.join('\n') + '\n>'
    : '<LiquidGlass preset="' + preset + '">';
  return opening + '\n  <YourContent />\n</LiquidGlass>';
}
