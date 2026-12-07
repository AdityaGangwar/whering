import type { BuyLinkItem, OccasionCategory } from '../types/whering';

interface VisualSpec {
  id: string;
  occasion: OccasionCategory | string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  fitLabel: string;
  pieces: Pick<BuyLinkItem, 'name'>[];
}

const COLOR_HEX_MAP: Record<string, string> = {
  Black: '#18181B',
  Charcoal: '#27272A',
  White: '#E5E5E5',
  Cream: '#D6D3C9',
  Beige: '#B8A992',
  Navy: '#1E293B',
  Cobalt: '#2563EB',
  Green: '#166534',
  Olive: '#4D5D35',
  Grey: '#52525B',
  Burgundy: '#7F1D1D',
  Camel: '#A16207',
  Denim: '#334155',
  Brown: '#5C4033',
  Neon: '#A3E635',
  Coral: '#EF4444',
};

export function pickColorHex(colorTags: string[]): [string, string] {
  const first = COLOR_HEX_MAP[colorTags[0]] ?? '#27272A';
  const second = COLOR_HEX_MAP[colorTags[1]] ?? '#52525B';
  return [first, second];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildLookbookSvgUri(spec: VisualSpec): string {
  const topPiece = escapeXml(spec.pieces[0]?.name ?? 'Layered Top');
  const bottomPiece = escapeXml(spec.pieces[1]?.name ?? 'Tailored Bottom');
  const shoePiece = escapeXml(spec.pieces[2]?.name ?? 'Footwear');
  const fitText = escapeXml(spec.fitLabel.toUpperCase());
  const occasionText = escapeXml(spec.occasion.toUpperCase());
  const codeText = escapeXml(spec.id.toUpperCase());

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#111111" />
        <stop offset="100%" stop-color="#050505" />
      </linearGradient>
      <linearGradient id="topGarment" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${spec.primaryHex}" />
        <stop offset="100%" stop-color="#0D0D0D" stop-opacity="0.92" />
      </linearGradient>
      <linearGradient id="bottomGarment" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${spec.secondaryHex}" />
        <stop offset="100%" stop-color="#09090B" />
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#bg)" />
    <rect x="28" y="28" width="544" height="694" fill="none" stroke="#262626" stroke-width="2" />
    <circle cx="300" cy="136" r="36" fill="none" stroke="#3F3F46" stroke-width="2.5" />
    <path d="M185 215 L252 184 L348 184 L415 215 L446 355 L390 368 L374 268 L370 398 L230 398 L226 268 L210 368 L154 355 Z" fill="url(#topGarment)" stroke="#52525B" stroke-width="2" />
    <path d="M234 404 L366 404 L394 610 L322 610 L300 478 L278 610 L206 610 Z" fill="url(#bottomGarment)" stroke="#52525B" stroke-width="2" />
    <rect x="208" y="622" width="68" height="22" rx="6" fill="#27272A" stroke="#52525B" stroke-width="1.5" />
    <rect x="324" y="622" width="68" height="22" rx="6" fill="#27272A" stroke="#52525B" stroke-width="1.5" />
    <rect x="46" y="48" width="160" height="30" rx="4" fill="#18181B" stroke="#3F3F46" stroke-width="1" />
    <text x="126" y="68" fill="${spec.accentHex}" font-family="sans-serif" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="1.2">${occasionText}</text>
    <text x="552" y="68" fill="#A3A3A3" font-family="monospace" font-size="12" text-anchor="end">${codeText}</text>
    <rect x="44" y="660" width="512" height="44" rx="6" fill="#0F0F10" stroke="#262626" stroke-width="1" />
    <text x="60" y="686" fill="#F5F5F5" font-family="sans-serif" font-size="13" font-weight="600">${topPiece} + ${bottomPiece} / ${shoePiece}</text>
    <text x="542" y="686" fill="#E99C5B" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="end">${fitText}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
