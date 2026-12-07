import type { AvatarConfig } from '../types/whering';

export const AVATAR_SKIN_TONES = [
  { label: 'Porcelain', hex: '#F3D2C1' },
  { label: 'Warm Sand', hex: '#E0AC8B' },
  { label: 'Golden Honey', hex: '#C6865C' },
  { label: 'Chestnut', hex: '#8D5534' },
  { label: 'Deep Espresso', hex: '#58321F' },
  { label: 'Monochrome Doll', hex: '#D4D4D8' },
];

export const AVATAR_HAIRSTYLES: { id: AvatarConfig['hairstyle']; label: string }[] = [
  { id: 'short-crop', label: 'Short Crop' },
  { id: 'buzz', label: 'Buzz Cut' },
  { id: 'curls', label: 'Textured Curls' },
  { id: 'bob', label: 'Sleek Bob' },
  { id: 'long-wave', label: 'Long Waves' },
  { id: 'beanie', label: 'Ribbed Beanie' },
  { id: 'cap', label: '6-Panel Cap' },
];

export const AVATAR_HAIR_COLORS = [
  { label: 'Jet Black', hex: '#141414' },
  { label: 'Espresso', hex: '#3B2314' },
  { label: 'Ash Blonde', hex: '#D6B87C' },
  { label: 'Copper', hex: '#9A3412' },
  { label: 'Silver', hex: '#CBD5E1' },
  { label: 'Electric Lime', hex: '#CCFF00' },
];

export const AVATAR_OUTFIT_STYLES: { id: AvatarConfig['outfitStyle']; label: string }[] = [
  { id: 'hoodie', label: 'Boxy Hoodie' },
  { id: 'blazer', label: 'Tailored Blazer' },
  { id: 'turtleneck', label: 'Rib Turtleneck' },
  { id: 'tee', label: 'Heavy Crew Tee' },
  { id: 'jacket', label: 'Work Jacket' },
];

export const AVATAR_OUTFIT_COLORS = [
  { label: 'Obsidian', hex: '#18181B' },
  { label: 'Slate', hex: '#3F3F46' },
  { label: 'Ecru', hex: '#E5E5DC' },
  { label: 'Cobalt', hex: '#2563EB' },
  { label: 'Hyper Coral', hex: '#FF3B30' },
  { label: 'Olive', hex: '#4D5D35' },
];

export const AVATAR_EYEWEAR: { id: AvatarConfig['eyewear']; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'round-frames', label: 'Round Frames' },
  { id: 'square-shades', label: 'Dark Shades' },
  { id: 'wire-rim', label: 'Wire Rim' },
];

export const AVATAR_ACCESSORIES: { id: AvatarConfig['accessory']; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'ear-stud', label: 'Silver Stud' },
  { id: 'chain', label: 'Box Chain' },
  { id: 'scarf', label: 'Knit Scarf' },
  { id: 'headphones', label: 'Over-Ear Cans' },
];

export const AVATAR_BACKGROUNDS = [
  { label: 'Charcoal', hex: '#18181B' },
  { label: 'Electric Lime', hex: '#3A4A06' },
  { label: 'Cobalt Night', hex: '#172554' },
  { label: 'Deep Crimson', hex: '#450A0A' },
  { label: 'Forest', hex: '#14331C' },
  { label: 'Plum', hex: '#2E1065' },
];

export function randomizeAvatar(): AvatarConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    skinTone: pick(AVATAR_SKIN_TONES).hex,
    hairstyle: pick(AVATAR_HAIRSTYLES).id,
    hairColor: pick(AVATAR_HAIR_COLORS).hex,
    outfitStyle: pick(AVATAR_OUTFIT_STYLES).id,
    outfitColor: pick(AVATAR_OUTFIT_COLORS).hex,
    eyewear: pick(AVATAR_EYEWEAR).id,
    accessory: pick(AVATAR_ACCESSORIES).id,
    backgroundColor: pick(AVATAR_BACKGROUNDS).hex,
  };
}
