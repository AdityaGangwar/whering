import React from 'react';
import type { AvatarConfig } from '../types/whering';
import {
  AVATAR_ACCESSORIES,
  AVATAR_BACKGROUNDS,
  AVATAR_EYEWEAR,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRSTYLES,
  AVATAR_OUTFIT_COLORS,
  AVATAR_OUTFIT_STYLES,
  AVATAR_SKIN_TONES,
  randomizeAvatar,
} from '../utils/avatarPresets';
import { Avatar } from './Avatar';

interface AvatarBuilderProps {
  value: AvatarConfig;
  onChange: (next: AvatarConfig) => void;
}

export const AvatarBuilder: React.FC<AvatarBuilderProps> = ({ value, onChange }) => {
  const updateField = <K extends keyof AvatarConfig>(key: K, fieldValue: AvatarConfig[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-line bg-surface p-4">
        <Avatar avatarConfig={value} size="2xl" />
        <div className="flex-1 text-center sm:text-left space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            Anonymous Identity Avatar
          </p>
          <p className="text-xs text-ink-muted">
            Customize your look across posts, comments, and DMs without exposing your face.
          </p>
          <button
            type="button"
            onClick={() => onChange(randomizeAvatar())}
            className="min-h-10 rounded-lg border border-accent-border bg-card px-3.5 py-1.5 text-xs font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent transition-colors"
          >
            Randomize Look
          </button>
        </div>
      </div>

      {/* Skin Tone & Backdrop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            Skin / Base Tone
          </span>
          <div className="flex flex-wrap gap-2">
            {AVATAR_SKIN_TONES.map((tone) => (
              <button
                key={tone.hex}
                type="button"
                aria-label={`Skin tone ${tone.label}`}
                aria-pressed={value.skinTone === tone.hex}
                onClick={() => updateField('skinTone', tone.hex)}
                className={`h-9 w-9 rounded-full border-2 transition-transform ${
                  value.skinTone === tone.hex
                    ? 'border-accent-border scale-110 ring-2 ring-accent/40'
                    : 'border-line'
                }`}
                style={{ backgroundColor: tone.hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            Backdrop Color
          </span>
          <div className="flex flex-wrap gap-2">
            {AVATAR_BACKGROUNDS.map((bg) => (
              <button
                key={bg.hex}
                type="button"
                aria-label={`Backdrop ${bg.label}`}
                aria-pressed={value.backgroundColor === bg.hex}
                onClick={() => updateField('backgroundColor', bg.hex)}
                className={`h-9 w-9 rounded-full border-2 transition-transform ${
                  value.backgroundColor === bg.hex
                    ? 'border-accent-border scale-110 ring-2 ring-accent/40'
                    : 'border-line'
                }`}
                style={{ backgroundColor: bg.hex }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hairstyle + Hair Color */}
      <div className="space-y-2.5">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Hairstyle & Headwear
        </span>
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_HAIRSTYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => updateField('hairstyle', style.id)}
              className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                value.hairstyle === style.id
                  ? 'border-accent bg-accent text-ink-on-accent'
                  : 'border-line bg-surface text-ink'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-ink-muted">Color:</span>
          {AVATAR_HAIR_COLORS.map((hc) => (
            <button
              key={hc.hex}
              type="button"
              aria-label={`Hair color ${hc.label}`}
              onClick={() => updateField('hairColor', hc.hex)}
              className={`h-7 w-7 rounded-full border-2 ${
                value.hairColor === hc.hex ? 'border-accent-border scale-110' : 'border-line'
              }`}
              style={{ backgroundColor: hc.hex }}
            />
          ))}
        </div>
      </div>

      {/* Outfit Style + Color */}
      <div className="space-y-2.5">
        <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
          Avatar Outfit
        </span>
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_OUTFIT_STYLES.map((outfit) => (
            <button
              key={outfit.id}
              type="button"
              onClick={() => updateField('outfitStyle', outfit.id)}
              className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                value.outfitStyle === outfit.id
                  ? 'border-accent bg-accent text-ink-on-accent'
                  : 'border-line bg-surface text-ink'
              }`}
            >
              {outfit.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-ink-muted">Color:</span>
          {AVATAR_OUTFIT_COLORS.map((oc) => (
            <button
              key={oc.hex}
              type="button"
              aria-label={`Outfit color ${oc.label}`}
              onClick={() => updateField('outfitColor', oc.hex)}
              className={`h-7 w-7 rounded-full border-2 ${
                value.outfitColor === oc.hex ? 'border-accent-border scale-110' : 'border-line'
              }`}
              style={{ backgroundColor: oc.hex }}
            />
          ))}
        </div>
      </div>

      {/* Eyewear & Accessories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            Eyewear
          </span>
          <div className="flex flex-wrap gap-1.5">
            {AVATAR_EYEWEAR.map((eye) => (
              <button
                key={eye.id}
                type="button"
                onClick={() => updateField('eyewear', eye.id)}
                className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  value.eyewear === eye.id
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-surface text-ink'
                }`}
              >
                {eye.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            Accessories
          </span>
          <div className="flex flex-wrap gap-1.5">
            {AVATAR_ACCESSORIES.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => updateField('accessory', acc.id)}
                className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  value.accessory === acc.id
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-surface text-ink'
                }`}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
