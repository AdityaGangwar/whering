import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BUDGET_TIERS, OCCASIONS } from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type {
  BudgetTier,
  BuyLinkItem,
  ColorSwatch,
  FeedbackTone,
  OccasionCategory,
  OutfitVariation,
  WeatherTag,
} from '../types/whering';
import { WEATHER_TAGS } from '../utils/preferences';
import { CloseIcon, FilterSlashIcon, FlipCameraIcon } from './Icons';
import { PhotoPrivacyEditor } from './PhotoPrivacyEditor';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublished: () => void;
}

const FIT_TAG_OPTIONS = ['Boxy', 'Relaxed', 'Tailored', 'Baggy', 'Slim', 'Cropped', 'Oversized'];
const COLOR_TAG_OPTIONS = ['Black', 'Charcoal', 'White', 'Cream', 'Navy', 'Green', 'Cobalt', 'Beige'];

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onPublished,
}) => {
  const { triggerCameraRoast, publishOutfit } = useWhering();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [cameraStatus, setCameraStatus] = useState<'loading' | 'live' | 'unavailable'>('loading');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [extractedSwatches, setExtractedSwatches] = useState<ColorSwatch[]>([]);
  const [roastBanner, setRoastBanner] = useState<{ text: string; count: number } | null>(null);

  const [occasion, setOccasion] = useState<OccasionCategory>('College');
  const [caption, setCaption] = useState('');
  const [fitHeight, setFitHeight] = useState('');
  const [fitType, setFitType] = useState('');
  const [selectedFits, setSelectedFits] = useState<string[]>(['Relaxed']);
  const [selectedColors, setSelectedColors] = useState<string[]>(['Black']);
  const [selectedWeather, setSelectedWeather] = useState<WeatherTag[]>(['Humid / Summer']);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('gentle');
  const [isThreadMode, setIsThreadMode] = useState(false);
  const [pieceThreadTitle, setPieceThreadTitle] = useState('');
  const [extraLookNotes, setExtraLookNotes] = useState<[string, string]>([
    'Evening swap with dark denim + boots',
    'Weekend layer over relaxed knit',
  ]);
  const [alsoShareToStory, setAlsoShareToStory] = useState(true);
  const [composerError, setComposerError] = useState<string | null>(null);

  // Shop / Buy Links + Budget Tier builder
  const [buyLinks, setBuyLinks] = useState<BuyLinkItem[]>([]);
  const [linkSlot, setLinkSlot] = useState<BuyLinkItem['slot']>('Top');
  const [linkName, setLinkName] = useState('');
  const [linkBrand, setLinkBrand] = useState('');
  const [linkPrice, setLinkPrice] = useState('');
  const [linkBudgetTier, setLinkBudgetTier] = useState<BudgetTier>('Mid-Range');
  const [linkUrl, setLinkUrl] = useState('');

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCameraStream = useCallback(async () => {
    setCameraStatus('loading');
    setCameraError(null);
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('unavailable');
      setCameraError(
        'Camera access is unavailable here. Upload a photo directly from your device gallery.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('live');
    } catch {
      setCameraStatus('unavailable');
      setCameraError(
        'Camera permission was declined or no camera was detected. Upload a photo from your device gallery.'
      );
    }
  }, [facingMode, stopCameraStream]);

  useEffect(() => {
    if (!isOpen || rawImageUrl || editedImageUrl) {
      stopCameraStream();
      return;
    }

    let cancelled = false;
    const connect = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!cancelled) {
          setCameraStatus('unavailable');
          setCameraError(
            'Camera access is unavailable here. Upload a photo directly from your device gallery.'
          );
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraStatus('live');
      } catch {
        if (!cancelled) {
          setCameraStatus('unavailable');
          setCameraError(
            'Camera permission was declined or no camera was detected. Upload a photo from your device gallery.'
          );
        }
      }
    };

    connect();

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [isOpen, facingMode, rawImageUrl, editedImageUrl, stopCameraStream]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFiltersRoastClick = () => {
    const nextRoast = triggerCameraRoast();
    setRoastBanner((prev) => ({
      text: nextRoast,
      count: (prev?.count ?? 0) + 1,
    }));
  };

  const handleSnapFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || cameraStatus !== 'live') return;

    const width = video.videoWidth || 720;
    const height = video.videoHeight || 900;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    setRawImageUrl(canvas.toDataURL('image/jpeg', 0.92));
    stopCameraStream();
  };

  const handleUploadFromGallery = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImageUrl(reader.result);
        stopCameraStream();
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleChip = (value: string, list: string[], setter: (next: string[]) => void) => {
    if (list.includes(value)) {
      if (list.length > 1) setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const toggleWeatherChip = (tag: WeatherTag) => {
    setSelectedWeather((prev) =>
      prev.includes(tag) ? (prev.length > 1 ? prev.filter((item) => item !== tag) : prev) : [...prev, tag]
    );
  };

  const handleAddBuyLink = () => {
    if (!linkName.trim()) return;
    const normalizedUrl =
      linkUrl.trim() && !/^https?:\/\//i.test(linkUrl.trim())
        ? `https://${linkUrl.trim()}`
        : linkUrl.trim() || undefined;

    setBuyLinks([
      ...buyLinks,
      {
        id: `bl-${Date.now()}`,
        slot: linkSlot,
        name: linkName.trim(),
        brand: linkBrand.trim() || undefined,
        price: linkPrice.trim() || undefined,
        budgetTier: linkBudgetTier,
        url: normalizedUrl,
      },
    ]);
    setLinkName('');
    setLinkBrand('');
    setLinkPrice('');
    setLinkUrl('');
  };

  const handlePublish = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editedImageUrl) return;
    if (!caption.trim()) {
      setComposerError('Add a quick note about your outfit proportions or occasion.');
      return;
    }

    const combinedFitRef = [fitHeight.trim(), fitType.trim()].filter(Boolean).join(' • ');
    const swatchColorNames = extractedSwatches.map((s) => s.name);
    const mergedColors = Array.from(new Set([...selectedColors, ...swatchColorNames]));

    const builtVariations: OutfitVariation[] | undefined = isThreadMode
      ? [
          {
            id: `var-1-${Date.now()}`,
            label: 'Look 1 · Main Fit',
            imageUrl: editedImageUrl,
            fallbackVisualUrl: editedImageUrl,
            note: caption.trim(),
          },
          {
            id: `var-2-${Date.now()}`,
            label: 'Look 2 · Alternate',
            imageUrl: editedImageUrl,
            fallbackVisualUrl: editedImageUrl,
            note: extraLookNotes[0],
          },
          {
            id: `var-3-${Date.now()}`,
            label: 'Look 3 · Rewear',
            imageUrl: editedImageUrl,
            fallbackVisualUrl: editedImageUrl,
            note: extraLookNotes[1],
          },
        ]
      : undefined;

    publishOutfit({
      imageUrl: editedImageUrl,
      occasion,
      caption,
      fitTags: selectedFits,
      colorTags: mergedColors,
      vibeTags: ['Authentic'],
      weatherTags: selectedWeather,
      feedbackTone,
      pieceThreadTitle: isThreadMode
        ? pieceThreadTitle.trim() || '1 Piece, 3 Ways Styling Thread'
        : undefined,
      variations: builtVariations,
      colorSwatches: extractedSwatches,
      fitReference: combinedFitRef || undefined,
      pieces:
        buyLinks.length > 0
          ? buyLinks
          : [
              { id: 'def-top', slot: 'Top', name: 'Featured Top', budgetTier: 'Mid-Range' },
              {
                id: 'def-bot',
                slot: 'Bottom',
                name: 'Featured Bottom',
                budgetTier: 'Thrifted / Local',
              },
            ],
      alsoShareToStory,
    });

    onPublished();
    onClose();
  };

  const stepHeading = !rawImageUrl
    ? 'Capture or Upload Photo'
    : !editedImageUrl
      ? 'Privacy & Sticker Editor'
      : 'Tag Occasion, Fit Context & Buy Links';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
    >
      <div className="flex w-full max-w-xl max-h-[94dvh] flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">
              Whering Raw Studio
            </p>
            <h2 id="camera-modal-title" className="font-display text-lg font-bold">
              {stepHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload studio"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {!rawImageUrl && (
            <>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-line bg-surface">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${
                    cameraStatus === 'live' ? 'block' : 'hidden'
                  }`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {cameraStatus === 'loading' && (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <p className="text-sm font-semibold text-ink">
                      Connecting to device camera...
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Or upload an existing photo from your gallery below.
                    </p>
                  </div>
                )}

                {cameraStatus === 'unavailable' && (
                  <div className="flex h-full flex-col justify-center p-6">
                    <div className="rounded-xl border border-line bg-card p-5 space-y-3 text-center">
                      <p className="text-sm font-bold text-ink">Camera Preview Unavailable</p>
                      <p className="text-xs text-ink-muted leading-relaxed">{cameraError}</p>
                      <div className="flex flex-wrap justify-center gap-2 pt-1">
                        <label
                          htmlFor="gallery-upload-input"
                          className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover cursor-pointer"
                        >
                          Upload Photo from Gallery
                        </label>
                        <button
                          type="button"
                          onClick={startCameraStream}
                          className="min-h-11 rounded-lg border border-accent-border px-3.5 py-2 text-xs font-bold text-accent-ink"
                        >
                          Retry Camera
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {roastBanner && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="absolute inset-x-3 top-3 z-20 rounded-xl border-2 border-terracotta bg-[#1E1815]/95 p-3.5 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-terracotta">
                          Filters Disabled · Roast #{roastBanner.count}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#FFEBD4]">
                          {roastBanner.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRoastBanner(null)}
                        aria-label="Dismiss roast message"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#29231F] text-[#FFEBD4]"
                      >
                        <CloseIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-3">
                <button
                  type="button"
                  onClick={handleFiltersRoastClick}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-card px-3.5 py-2 text-xs font-bold text-ink hover:border-terracotta-border"
                >
                  <FilterSlashIcon className="w-4 h-4" />
                  <span>Filters</span>
                </button>

                <button
                  type="button"
                  onClick={handleSnapFrame}
                  disabled={cameraStatus !== 'live'}
                  aria-label="Capture outfit photo"
                  className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-accent-border bg-card disabled:opacity-40"
                >
                  <span className="h-10 w-10 rounded-full bg-accent" />
                </button>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="gallery-upload-input"
                    className="inline-flex min-h-11 items-center rounded-lg border border-accent-border bg-card px-3 py-2 text-xs font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent"
                  >
                    Gallery
                  </label>
                  <input
                    id="gallery-upload-input"
                    type="file"
                    accept="image/*"
                    onChange={handleUploadFromGallery}
                    className="sr-only"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                    }
                    aria-label="Flip camera lens"
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line-strong bg-card px-3 py-2 text-xs font-semibold text-ink"
                  >
                    <FlipCameraIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}

          {rawImageUrl && !editedImageUrl && (
            <PhotoPrivacyEditor
              sourceImageUrl={rawImageUrl}
              onRetake={() => {
                setRawImageUrl(null);
                startCameraStream();
              }}
              onComplete={(flattenedDataUrl, swatches) => {
                setEditedImageUrl(flattenedDataUrl);
                setExtractedSwatches(swatches);
              }}
            />
          )}

          {editedImageUrl && (
            <form onSubmit={handlePublish} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-line bg-surface p-3">
                <div className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-lg border border-line">
                  <img
                    src={editedImageUrl}
                    alt="Anonymized outfit preview"
                    width={240}
                    height={300}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="text-xs font-bold text-accent-ink">
                    Auto-Extracted Outfit Palette
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    {extractedSwatches.map((swatch) => (
                      <span
                        key={swatch.name}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-line-strong"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.name}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditedImageUrl(null)}
                    className="min-h-9 rounded-lg border border-line-strong bg-card px-3 py-1 text-xs font-bold text-ink"
                  >
                    Re-open Privacy Editor
                  </button>
                </div>
              </div>

              {composerError && (
                <p
                  role="alert"
                  className="rounded-lg border border-terracotta-border bg-terracotta-tint px-3 py-2 text-xs font-medium text-terracotta-ink"
                >
                  {composerError}
                </p>
              )}

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Tag Occasion
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {OCCASIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setOccasion(item)}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        occasion === item
                          ? 'border-accent bg-accent text-ink-on-accent'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="camera-caption"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Fit Caption
                </label>
                <textarea
                  id="camera-caption"
                  rows={2}
                  value={caption}
                  onChange={(e) => {
                    setCaption(e.target.value);
                    if (composerError) setComposerError(null);
                  }}
                  placeholder="What are you wearing and where are you headed?"
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              {/* Optional Fit Reference Context */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="fit-height-input"
                    className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1"
                  >
                    Height (Optional Fit Reference)
                  </label>
                  <input
                    id="fit-height-input"
                    type="text"
                    value={fitHeight}
                    onChange={(e) => setFitHeight(e.target.value)}
                    placeholder={`e.g. 5'9"`}
                    className="w-full min-h-10 rounded-lg border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-muted"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fit-type-input"
                    className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1"
                  >
                    Build / Fit Type (Optional)
                  </label>
                  <input
                    id="fit-type-input"
                    type="text"
                    value={fitType}
                    onChange={(e) => setFitType(e.target.value)}
                    placeholder="e.g. Relaxed Fit"
                    className="w-full min-h-10 rounded-lg border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-muted"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                    Fit Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {FIT_TAG_OPTIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleChip(tag, selectedFits, setSelectedFits)}
                        className={`min-h-9 rounded px-2.5 py-1 text-xs font-semibold ${
                          selectedFits.includes(tag)
                            ? 'bg-accent text-ink-on-accent'
                            : 'border border-line bg-surface text-ink'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                    Color Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_TAG_OPTIONS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => toggleChip(color, selectedColors, setSelectedColors)}
                        className={`min-h-9 rounded px-2.5 py-1 text-xs font-semibold ${
                          selectedColors.includes(color)
                            ? 'bg-accent text-ink-on-accent'
                            : 'border border-line bg-surface text-ink'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                    Weather & Dress Code
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {WEATHER_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleWeatherChip(tag)}
                        className={`min-h-9 rounded px-2.5 py-1 text-xs font-semibold ${
                          selectedWeather.includes(tag)
                            ? 'border border-aqua-border bg-aqua text-ink-on-accent'
                            : 'border border-line bg-surface text-ink'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                    Feedback Tone Requested
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFeedbackTone('gentle')}
                      aria-pressed={feedbackTone === 'gentle'}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                        feedbackTone === 'gentle'
                          ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      Gentle Advice
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackTone('strict')}
                      aria-pressed={feedbackTone === 'strict'}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                        feedbackTone === 'strict'
                          ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      Strict Critique
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional 1-Piece, 3-Ways Thread Toggle */}
              <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-ink">1-Piece, 3-Ways Styling Thread</p>
                    <p className="text-[11px] text-ink-muted">
                      Show 3 ways to style your hero piece as swipeable slides on this post.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isThreadMode}
                    onClick={() => setIsThreadMode((prev) => !prev)}
                    className={`min-h-9 rounded-lg border px-3 py-1 text-xs font-bold ${
                      isThreadMode
                        ? 'border-accent bg-accent text-ink-on-accent'
                        : 'border-line bg-card text-ink'
                    }`}
                  >
                    {isThreadMode ? '3-Ways On' : 'Single Look'}
                  </button>
                </div>
                {isThreadMode && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={pieceThreadTitle}
                      onChange={(e) => setPieceThreadTitle(e.target.value)}
                      placeholder="Thread title (e.g. 1 Piece, 3 Ways: Charcoal Work Jacket)"
                      aria-label="Styling thread title"
                      className="w-full min-h-9 rounded-lg border border-line bg-card px-3 text-xs text-ink placeholder:text-ink-muted"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={extraLookNotes[0]}
                        onChange={(e) => setExtraLookNotes([e.target.value, extraLookNotes[1]])}
                        aria-label="Look 2 styling note"
                        className="min-h-9 rounded-lg border border-line bg-card px-2.5 text-xs text-ink"
                      />
                      <input
                        type="text"
                        value={extraLookNotes[1]}
                        onChange={(e) => setExtraLookNotes([extraLookNotes[0], e.target.value])}
                        aria-label="Look 3 styling note"
                        className="min-h-9 rounded-lg border border-line bg-card px-2.5 text-xs text-ink"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Shop / Buy Links + Budget Tier Builder */}
              <div className="rounded-xl border border-line bg-surface p-3.5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
                  Optional: Shop / Buy Links & Budget Tiers
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <select
                    aria-label="Garment slot"
                    value={linkSlot}
                    onChange={(e) => setLinkSlot(e.target.value as BuyLinkItem['slot'])}
                    className="min-h-10 rounded-lg border border-line bg-card px-2.5 text-xs text-ink"
                  >
                    <option value="Outerwear">Outerwear</option>
                    <option value="Top">Top</option>
                    <option value="Bottom">Bottom</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Accessory">Accessory</option>
                  </select>
                  <input
                    type="text"
                    value={linkName}
                    onChange={(e) => setLinkName(e.target.value)}
                    placeholder="Item name"
                    aria-label="Garment name"
                    className="min-h-10 rounded-lg border border-line bg-card px-2.5 text-xs text-ink placeholder:text-ink-muted"
                  />
                  <input
                    type="text"
                    value={linkBrand}
                    onChange={(e) => setLinkBrand(e.target.value)}
                    placeholder="Brand / Local"
                    aria-label="Brand"
                    className="min-h-10 rounded-lg border border-line bg-card px-2.5 text-xs text-ink placeholder:text-ink-muted"
                  />
                  <input
                    type="text"
                    value={linkPrice}
                    onChange={(e) => setLinkPrice(e.target.value)}
                    placeholder="Price (optional)"
                    aria-label="Price"
                    className="min-h-10 rounded-lg border border-line bg-card px-2.5 text-xs text-ink placeholder:text-ink-muted"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    aria-label="Budget Tier"
                    value={linkBudgetTier}
                    onChange={(e) => setLinkBudgetTier(e.target.value as BudgetTier)}
                    className="min-h-10 rounded-lg border border-line bg-card px-2.5 text-xs text-ink"
                  >
                    {BUDGET_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://store.com/... (optional)"
                    aria-label="Buy link URL"
                    className="min-h-10 rounded-lg border border-line bg-card px-3 text-xs text-ink placeholder:text-ink-muted"
                  />
                  <button
                    type="button"
                    onClick={handleAddBuyLink}
                    className="min-h-10 rounded-lg border border-accent-border bg-card px-3 text-xs font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent"
                  >
                    + Add Item
                  </button>
                </div>

                {buyLinks.length > 0 && (
                  <ul className="space-y-1.5">
                    {buyLinks.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded bg-card border border-line px-3 py-1.5 text-xs"
                      >
                        <span className="truncate">
                          <strong className="text-accent-ink">{item.slot}:</strong> {item.name}
                          {item.budgetTier ? ` [${item.budgetTier}]` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBuyLinks(buyLinks.filter((b) => b.id !== item.id))}
                          className="text-xs text-terracotta-ink font-bold"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label
                htmlFor="share-to-story-check"
                className="flex items-center gap-2.5 text-xs font-medium text-ink py-1"
              >
                <input
                  id="share-to-story-check"
                  type="checkbox"
                  checked={alsoShareToStory}
                  onChange={(e) => setAlsoShareToStory(e.target.checked)}
                  className="h-4 w-4 accent-[#E99C5B]"
                />
                <span>Also share to 24-hour Outfit Stories</span>
              </label>

              <button
                type="submit"
                className="w-full min-h-11 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
              >
                Publish Anonymous Fit Check
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
