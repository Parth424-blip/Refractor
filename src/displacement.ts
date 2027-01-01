/** The RGB map encodes a displacement vector near a rounded rectangle's edge.
 * Red/green 128 are neutral; blue is unused. Dimensions are CSS pixels. */
export function displacementMap(w: number, h: number, radius: number, edge: number, limit = 400) {
  const scale = Math.min(1, limit / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  const data = new Uint8ClampedArray(width * height * 4);
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  // Keep a neutral center even for shallow pills and oversized edge settings.
  const band = Math.max(1, Math.min(edge, Math.min(w, h) * .43));
  function sdf(x: number, y: number) {
    const qx = Math.abs(x - w / 2) - (w / 2 - r);
    const qy = Math.abs(y - h / 2) - (h / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const px = (x + 0.5) * w / width, py = (y + 0.5) * h / height;
    const distance = sdf(px, py);
    const position = Math.max(0, Math.min(1, 1 + distance / band));
    // Quintic easing keeps the first and second derivative smooth at both ends.
    const strength = position ** 3 * (position * (position * 6 - 15) + 10);
    const nx = sdf(px + .5, py) - sdf(px - .5, py);
    const ny = sdf(px, py + .5) - sdf(px, py - .5);
    const length = Math.max(1, Math.hypot(nx, ny));
    const i = (y * width + x) * 4;
    data[i] = 128 - (nx / length) * strength * 127;
    data[i + 1] = 128 - (ny / length) * strength * 127;
    data[i + 2] = 128; data[i + 3] = 255;
  }
  return { width, height, data };
}
