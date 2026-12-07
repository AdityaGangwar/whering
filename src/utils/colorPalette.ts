import type { ColorSwatch } from '../types/whering';

const COLOR_LIBRARY: { name: string; hex: string; r: number; g: number; b: number }[] = [
  { name: 'Black', hex: '#141414', r: 20, g: 20, b: 20 },
  { name: 'Charcoal', hex: '#2E2E33', r: 46, g: 46, b: 51 },
  { name: 'Grey', hex: '#71717A', r: 113, g: 113, b: 122 },
  { name: 'White', hex: '#E5E5E5', r: 229, g: 229, b: 229 },
  { name: 'Cream', hex: '#D6D3C9', r: 214, g: 211, b: 201 },
  { name: 'Beige', hex: '#B8A992', r: 184, g: 169, b: 146 },
  { name: 'Brown', hex: '#6B442A', r: 107, g: 68, b: 42 },
  { name: 'Navy', hex: '#1E293B', r: 30, g: 41, b: 59 },
  { name: 'Cobalt', hex: '#2563EB', r: 37, g: 99, b: 235 },
  { name: 'Green', hex: '#166534', r: 22, g: 101, b: 52 },
  { name: 'Olive', hex: '#4D5D35', r: 77, g: 93, b: 53 },
  { name: 'Coral', hex: '#EF4444', r: 239, g: 68, b: 68 },
  { name: 'Burgundy', hex: '#7F1D1D', r: 127, g: 29, b: 29 },
  { name: 'Neon', hex: '#CCFF00', r: 204, g: 255, b: 0 },
];

export function swatchForColorName(name: string): ColorSwatch {
  const normalized = name.trim().toLowerCase();
  const match = COLOR_LIBRARY.find((entry) => entry.name.toLowerCase() === normalized);
  if (match) return { hex: match.hex, name: match.name };
  if (normalized === 'denim') return { hex: '#334155', name: 'Navy' };
  if (normalized === 'camel') return { hex: '#A16207', name: 'Beige' };
  return { hex: '#3F3F46', name: name || 'Charcoal' };
}

function nearestColorName(r: number, g: number, b: number): string {
  let best = COLOR_LIBRARY[0];
  let bestDist = Infinity;
  for (const candidate of COLOR_LIBRARY) {
    const dr = r - candidate.r;
    const dg = g - candidate.g;
    const db = b - candidate.b;
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  return best.name;
}

function toHex(value: number): string {
  return Math.min(255, Math.max(0, Math.round(value)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

export function extractPaletteFromCanvas(canvas: HTMLCanvasElement): ColorSwatch[] {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return [
      { hex: '#18181B', name: 'Black' },
      { hex: '#52525B', name: 'Grey' },
      { hex: '#D6D3C9', name: 'Cream' },
    ];
  }

  const w = canvas.width;
  const h = canvas.height;
  const stepX = Math.max(12, Math.floor(w / 18));
  const stepY = Math.max(12, Math.floor(h / 18));

  const buckets = new Map<
    string,
    { name: string; count: number; rSum: number; gSum: number; bSum: number }
  >();

  for (let y = Math.floor(h * 0.12); y < h * 0.92; y += stepY) {
    for (let x = Math.floor(w * 0.12); x < w * 0.88; x += stepX) {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      const name = nearestColorName(pixel[0], pixel[1], pixel[2]);
      const existing = buckets.get(name);
      if (existing) {
        existing.count += 1;
        existing.rSum += pixel[0];
        existing.gSum += pixel[1];
        existing.bSum += pixel[2];
      } else {
        buckets.set(name, {
          name,
          count: 1,
          rSum: pixel[0],
          gSum: pixel[1],
          bSum: pixel[2],
        });
      }
    }
  }

  const top = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((bucket) => ({
      name: bucket.name,
      hex: `#${toHex(bucket.rSum / bucket.count)}${toHex(bucket.gSum / bucket.count)}${toHex(
        bucket.bSum / bucket.count
      )}`,
    }));

  return top.length > 0
    ? top
    : [
        { hex: '#18181B', name: 'Black' },
        { hex: '#52525B', name: 'Grey' },
        { hex: '#D6D3C9', name: 'Cream' },
      ];
}

export function buildSwatchesFromTags(colorTags: string[]): ColorSwatch[] {
  const unique = Array.from(new Set(colorTags)).slice(0, 4);
  const swatches = unique.map(swatchForColorName);
  if (swatches.length < 3) {
    const defaults: ColorSwatch[] = [
      { hex: '#18181B', name: 'Black' },
      { hex: '#D6D3C9', name: 'Cream' },
      { hex: '#52525B', name: 'Grey' },
    ];
    for (const def of defaults) {
      if (!swatches.some((s) => s.name === def.name) && swatches.length < 3) {
        swatches.push(def);
      }
    }
  }
  return swatches;
}
