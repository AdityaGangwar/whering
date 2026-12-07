import React from 'react';
import type { AvatarConfig, UserProfile } from '../types/whering';

interface AvatarProps {
  user?: Pick<UserProfile, 'avatar' | 'handle'>;
  avatarConfig?: AvatarConfig;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  ringMode?: 'none' | 'unviewed' | 'viewed';
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
  '2xl': 'w-28 h-28',
};

export const Avatar: React.FC<AvatarProps> = ({
  user,
  avatarConfig,
  size = 'md',
  ringMode = 'none',
}) => {
  const cfg: AvatarConfig = avatarConfig ??
    user?.avatar ?? {
      skinTone: '#E0AC8B',
      hairstyle: 'short-crop',
      hairColor: '#141414',
      outfitStyle: 'hoodie',
      outfitColor: '#18181B',
      eyewear: 'none',
      accessory: 'none',
      backgroundColor: '#18181B',
    };

  const ringClass =
    ringMode === 'unviewed'
      ? 'ring-2 ring-accent-border ring-offset-2 ring-offset-canvas'
      : ringMode === 'viewed'
        ? 'ring-2 ring-line-strong ring-offset-2 ring-offset-canvas'
        : 'border border-line';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none ${SIZE_CLASSES[size]} ${ringClass}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" className="w-full h-full">
        {/* Background */}
        <rect width="80" height="80" fill={cfg.backgroundColor} />

        {/* Subtle geometric backdrop highlight */}
        <circle cx="40" cy="40" r="32" fill="#FFFFFF" fillOpacity="0.06" />

        {/* Back layer for long-wave hair */}
        {cfg.hairstyle === 'long-wave' && (
          <path
            d="M20 34C20 18 60 18 60 34L63 58H17L20 34Z"
            fill={cfg.hairColor}
          />
        )}

        {/* Outfit / Torso */}
        <path
          d="M14 80C15 62 24 54 40 54C56 54 65 62 66 80H14Z"
          fill={cfg.outfitColor}
          stroke="#000000"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />

        {/* Outfit Style Details */}
        {cfg.outfitStyle === 'blazer' && (
          <>
            <path d="M31 55L40 72L49 55" fill="#F5F5F5" />
            <path d="M27 56L36 74M53 56L44 74" stroke="#000000" strokeWidth="2" />
          </>
        )}
        {cfg.outfitStyle === 'hoodie' && (
          <>
            <path
              d="M27 57C31 64 49 64 53 57"
              fill="none"
              stroke="#000000"
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <line x1="35" y1="62" x2="35" y2="73" stroke="#E5E5E5" strokeWidth="1.5" />
            <line x1="45" y1="62" x2="45" y2="73" stroke="#E5E5E5" strokeWidth="1.5" />
          </>
        )}
        {cfg.outfitStyle === 'turtleneck' && (
          <rect
            x="32"
            y="49"
            width="16"
            height="10"
            rx="3"
            fill={cfg.outfitColor}
            stroke="#000000"
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />
        )}
        {cfg.outfitStyle === 'jacket' && (
          <>
            <line x1="40" y1="55" x2="40" y2="80" stroke="#E99C5B" strokeWidth="1.5" />
            <path d="M28 56L33 64H25Z" fill="#000000" fillOpacity="0.25" />
            <path d="M52 56L47 64H55Z" fill="#000000" fillOpacity="0.25" />
          </>
        )}

        {/* Neck */}
        <rect x="34" y="45" width="12" height="11" rx="4" fill={cfg.skinTone} />

        {/* Scarf Accessory */}
        {cfg.accessory === 'scarf' && (
          <path
            d="M28 52C34 57 46 57 52 52L50 61C44 64 36 64 30 61Z"
            fill="#E99C5B"
            stroke="#000000"
            strokeWidth="1.2"
          />
        )}

        {/* Chain Accessory */}
        {cfg.accessory === 'chain' && (
          <path
            d="M32 56C36 63 44 63 48 56"
            fill="none"
            stroke="#E5E5E5"
            strokeWidth="2.2"
            strokeDasharray="2 1"
          />
        )}

        {/* Ears */}
        <circle cx="24" cy="36" r="4" fill={cfg.skinTone} />
        <circle cx="56" cy="36" r="4" fill={cfg.skinTone} />

        {/* Ear Stud Accessory */}
        {cfg.accessory === 'ear-stud' && (
          <>
            <circle cx="23.5" cy="38.5" r="1.6" fill="#E99C5B" />
            <circle cx="56.5" cy="38.5" r="1.6" fill="#E99C5B" />
          </>
        )}

        {/* Head */}
        <rect x="24" y="18" width="32" height="32" rx="15" fill={cfg.skinTone} />

        {/* Eyes & Minimal Expression */}
        <circle cx="34" cy="35" r="2.2" fill="#141414" />
        <circle cx="46" cy="35" r="2.2" fill="#141414" />
        <path
          d="M36 42.5C38.5 44.2 41.5 44.2 44 42.5"
          fill="none"
          stroke="#141414"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* Hairstyles */}
        {cfg.hairstyle === 'short-crop' && (
          <path
            d="M23 30C23 18 32 14 40 14C48 14 57 18 57 30C53 24 47 22 40 22C33 22 27 24 23 30Z"
            fill={cfg.hairColor}
          />
        )}
        {cfg.hairstyle === 'buzz' && (
          <path
            d="M25 28C26 18 33 15 40 15C47 15 54 18 55 28C50 23 30 23 25 28Z"
            fill={cfg.hairColor}
            fillOpacity="0.85"
          />
        )}
        {cfg.hairstyle === 'curls' && (
          <g fill={cfg.hairColor}>
            <circle cx="27" cy="22" r="6" />
            <circle cx="35" cy="17" r="6.5" />
            <circle cx="45" cy="17" r="6.5" />
            <circle cx="53" cy="22" r="6" />
            <circle cx="24" cy="29" r="4.5" />
            <circle cx="56" cy="29" r="4.5" />
          </g>
        )}
        {cfg.hairstyle === 'bob' && (
          <path
            d="M21 38C21 17 31 13 40 13C49 13 59 17 59 38L55 43V27C50 23 30 23 25 27V43Z"
            fill={cfg.hairColor}
          />
        )}
        {cfg.hairstyle === 'long-wave' && (
          <path
            d="M23 29C24 16 33 13 40 13C47 13 56 16 57 29C51 22 29 22 23 29Z"
            fill={cfg.hairColor}
          />
        )}
        {cfg.hairstyle === 'beanie' && (
          <g>
            <path d="M23 26C23 14 31 10 40 10C49 10 57 14 57 26H23Z" fill={cfg.hairColor} />
            <rect
              x="22"
              y="22"
              width="36"
              height="7"
              rx="3"
              fill={cfg.hairColor}
              stroke="#000000"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          </g>
        )}
        {cfg.hairstyle === 'cap' && (
          <g>
            <path d="M23 25C24 14 32 11 40 11C48 11 56 14 57 25H23Z" fill={cfg.hairColor} />
            <path d="M22 24H62C62 27 56 28 44 27H22Z" fill={cfg.hairColor} stroke="#000000" strokeOpacity="0.4" />
          </g>
        )}

        {/* Headphones Accessory */}
        {cfg.accessory === 'headphones' && (
          <g>
            <path
              d="M21 35V28C21 15 59 15 59 28V35"
              fill="none"
              stroke="#F5F5F5"
              strokeWidth="3"
            />
            <rect x="18" y="30" width="6" height="12" rx="3" fill="#E99C5B" stroke="#000" strokeWidth="1" />
            <rect x="56" y="30" width="6" height="12" rx="3" fill="#E99C5B" stroke="#000" strokeWidth="1" />
          </g>
        )}

        {/* Eyewear */}
        {cfg.eyewear === 'round-frames' && (
          <g fill="none" stroke="#F5F5F5" strokeWidth="1.8">
            <circle cx="34" cy="35" r="5" />
            <circle cx="46" cy="35" r="5" />
            <line x1="39" y1="35" x2="41" y2="35" />
          </g>
        )}
        {cfg.eyewear === 'wire-rim' && (
          <g fill="none" stroke="#E99C5B" strokeWidth="1.4">
            <rect x="29" y="31" width="10" height="7.5" rx="2" />
            <rect x="41" y="31" width="10" height="7.5" rx="2" />
            <line x1="39" y1="34.5" x2="41" y2="34.5" />
          </g>
        )}
        {cfg.eyewear === 'square-shades' && (
          <g>
            <rect x="28" y="31" width="11" height="8" rx="1.5" fill="#09090B" stroke="#F5F5F5" strokeWidth="1.3" />
            <rect x="41" y="31" width="11" height="8" rx="1.5" fill="#09090B" stroke="#F5F5F5" strokeWidth="1.3" />
            <line x1="39" y1="34" x2="41" y2="34" stroke="#F5F5F5" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </span>
  );
};
