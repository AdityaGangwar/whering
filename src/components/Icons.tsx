import React from 'react';

interface IconProps {
  className?: string;
}

export const WheringMark: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <rect x="1.5" y="1.5" width="25" height="25" rx="5" stroke="currentColor" strokeWidth="2" />
    <path
      d="M6.5 8.5L10.2 19.5L14 11.5L17.8 19.5L21.5 8.5"
      stroke="var(--w-terracotta)"
      strokeWidth="2.3"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

export const FeedIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="3" width="16" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 18.5H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    <path d="M4 21.5H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
  </svg>
);

export const RankingsIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 20V11H9V20H4Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9.5 20V4H14.5V20H9.5Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M15 20V14H20V20H15Z" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const SuggestIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 4.5H20V16.5H11L6.5 20.5V16.5H4V4.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
    <path
      d="M9.8 9.2C9.8 8 10.8 7.2 12 7.2C13.2 7.2 14.1 7.9 14.1 9C14.1 10.1 12.9 10.5 12 11.2V12.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
    />
    <rect x="11.1" y="13.7" width="1.8" height="1.8" fill="currentColor" />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 8.5C3 7.4 3.9 6.5 5 6.5H7.5L9.2 4.2H14.8L16.5 6.5H19C20.1 6.5 21 7.4 21 8.5V18.5C21 19.6 20.1 20.5 19 20.5H5C3.9 20.5 3 19.6 3 18.5V8.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="12" cy="13.5" r="3.6" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const BookmarkIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = 'w-5 h-5',
  filled = false,
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3.5H18V20.5L12 16.2L6 20.5V3.5Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
  </svg>
);

export const UserIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="8" r="3.8" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M4.5 20.5C5.2 16.8 8.2 14.5 12 14.5C15.8 14.5 18.8 16.8 19.5 20.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
    />
  </svg>
);

export const MessageIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M3.5 5.5H20.5V18.5H3.5V5.5Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3.5 6.5L12 13L20.5 6.5" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const BagIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5 8H19L20 20.5H4L5 8Z" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M8.5 8V6.5C8.5 4.6 10.1 3 12 3C13.9 3 15.5 4.6 15.5 6.5V8"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </svg>
);

export const UpvoteIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-5 h-5',
  active = false,
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4L20 13H15V20H9V13H4L12 4Z"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
  </svg>
);

export const DownvoteIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = 'w-5 h-5',
  active = false,
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 20L4 11H9V4H15V11H20L12 20Z"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
  </svg>
);

export const CommentIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 4.5H20V16.5H10.5L6 20V16.5H4V4.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

export const InfoCircleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 11V16.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
    <rect x="11" y="7" width="2" height="2" fill="currentColor" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 7H20M4 17H20" stroke="currentColor" strokeWidth="1.8" />
    <rect x="7" y="4.5" width="4" height="5" fill="var(--w-card)" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13" y="14.5" width="4" height="5" fill="var(--w-card)" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const FilterSlashIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="9.5" cy="9.5" r="4.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="14.5" cy="14.5" r="4.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 20L20 4" stroke="var(--w-terracotta)" strokeWidth="2" strokeLinecap="square" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
  </svg>
);

export const FlipCameraIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 10C5.8 6.8 8.6 4.5 12 4.5C15.1 4.5 17.7 6.4 18.8 9"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path d="M16 9H19.5V5.5" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M19 14C18.2 17.2 15.4 19.5 12 19.5C8.9 19.5 6.3 17.6 5.2 15"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path d="M8 15H4.5V18.5" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5 12.5L9.8 17.2L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
  </svg>
);

export const ExternalLinkIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M14 4H20V10" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 14L20 4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M19 14V20H4V5H10" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const FeedbackIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 4.5H20V16.5H10.5L6 20.5V16.5H4V4.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M12 7.5L13.2 10H15.8L13.7 11.6L14.5 14.2L12 12.6L9.5 14.2L10.3 11.6L8.2 10H10.8L12 7.5Z"
      fill="currentColor"
    />
  </svg>
);

export const StarIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = 'w-4 h-4',
  filled = false,
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2L14.6 8.5L20.5 9.3L16.2 13.4L17.2 19.2L12 16.4L6.8 19.2L7.8 13.4L3.5 9.3L9.4 8.5L12 3.2Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
    />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M12 2.5V5M12 19V21.5M4.5 12H2M22 12H19.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
    />
  </svg>
);

export const MoonIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M20.2 14.7A8.5 8.5 0 0 1 9.3 3.8a8.5 8.5 0 1 0 10.9 10.9Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6.5 16.5V10.5C6.5 7.4 8.9 5 12 5C15.1 5 17.5 7.4 17.5 10.5V16.5L19.5 18.5H4.5L6.5 16.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M10 20.5C10.5 21.3 11.2 21.8 12 21.8C12.8 21.8 13.5 21.3 14 20.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const InstallAppIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4V14.5M12 14.5L7.8 10.3M12 14.5L16.2 10.3"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 17.5V19.2C5 19.9 5.6 20.5 6.3 20.5H17.7C18.4 20.5 19 19.9 19 19.2V17.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);
