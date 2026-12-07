import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ColorSwatch } from '../types/whering';
import { extractPaletteFromCanvas } from '../utils/colorPalette';

type EditorTool = 'pixelate' | 'shape' | 'sticker';
type ShapeKind = 'bar' | 'circle' | 'box' | 'face-blur';

interface OverlayItem {
  id: string;
  kind: 'shape' | 'sticker';
  shapeKind?: ShapeKind;
  sticker?: string;
  xPct: number;
  yPct: number;
  scale: number;
}

interface PhotoPrivacyEditorProps {
  sourceImageUrl: string;
  onRetake: () => void;
  onComplete: (flattenedDataUrl: string, extractedSwatches: ColorSwatch[]) => void;
}

const CANVAS_W = 720;
const CANVAS_H = 900;

const STICKER_PRESETS = ['😎', '🕶️', '🎭', '🫥', '🖤', '⚡'];

export const PhotoPrivacyEditor: React.FC<PhotoPrivacyEditorProps> = ({
  sourceImageUrl,
  onRetake,
  onComplete,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const isBrushingRef = useRef(false);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
  } | null>(null);

  const [activeTool, setActiveTool] = useState<EditorTool>('pixelate');
  const [brushSize, setBrushSize] = useState<'S' | 'M' | 'L'>('M');
  const [shapeKind, setShapeKind] = useState<ShapeKind>('bar');
  const [selectedSticker, setSelectedSticker] = useState<string>('😎');

  const [overlays, setOverlays] = useState<OverlayItem[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [undoCount, setUndoCount] = useState(0);
  const [brushCount, setBrushCount] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [tightCrop, setTightCrop] = useState(false);

  const drawBaseImage = useCallback(
    (img: HTMLImageElement, flipped = false, cropped = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const imgRatio = img.width / img.height;
      const canvasRatio = CANVAS_W / CANVAS_H;
      let drawW = CANVAS_W;
      let drawH = CANVAS_H;

      if (imgRatio > canvasRatio) {
        drawW = CANVAS_H * imgRatio;
      } else {
        drawH = CANVAS_W / imgRatio;
      }

      const zoom = cropped ? 1.18 : 1;
      drawW *= zoom;
      drawH *= zoom;
      const offsetX = (CANVAS_W - drawW) / 2;
      const offsetY = (CANVAS_H - drawH) / 2;

      ctx.save();
      if (flipped) {
        ctx.translate(CANVAS_W, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();

      historyRef.current = [];
      setUndoCount(0);
      setBrushCount(0);
    },
    []
  );

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      originalImageRef.current = img;
      setOverlays([]);
      setSelectedOverlayId(null);
      setIsFlipped(false);
      setTightCrop(false);
      drawBaseImage(img, false, false);
    };
    img.src = sourceImageUrl;
  }, [sourceImageUrl, drawBaseImage]);

  const handleToggleMirrorFlip = () => {
    const next = !isFlipped;
    setIsFlipped(next);
    if (originalImageRef.current) {
      drawBaseImage(originalImageRef.current, next, tightCrop);
    }
  };

  const handleToggleTightCrop = () => {
    const next = !tightCrop;
    setTightCrop(next);
    if (originalImageRef.current) {
      drawBaseImage(originalImageRef.current, isFlipped, next);
    }
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [...historyRef.current.slice(-14), snapshot];
    setUndoCount(historyRef.current.length);
  };

  const handleUndoBrush = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prev = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
    setUndoCount(historyRef.current.length);
    setBrushCount((c) => Math.max(0, c - 1));
  };

  const handleReset = () => {
    if (originalImageRef.current) {
      drawBaseImage(originalImageRef.current);
    }
  };

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: CANVAS_W / 2, y: CANVAS_H / 2, xPct: 50, yPct: 50 };
    const rect = canvas.getBoundingClientRect();
    const relX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const relY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    return {
      x: relX * CANVAS_W,
      y: relY * CANVAS_H,
      xPct: relX * 100,
      yPct: relY * 100,
    };
  };

  const pixelateRegionOnCtx = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    width: number,
    height: number,
    blockSize: number
  ) => {
    const sX = Math.max(0, Math.floor(startX));
    const sY = Math.max(0, Math.floor(startY));
    const eX = Math.min(CANVAS_W, Math.ceil(startX + width));
    const eY = Math.min(CANVAS_H, Math.ceil(startY + height));

    for (let y = sY; y < eY; y += blockSize) {
      for (let x = sX; x < eX; x += blockSize) {
        const sampleX = Math.min(CANVAS_W - 1, Math.max(0, Math.floor(x + blockSize / 2)));
        const sampleY = Math.min(CANVAS_H - 1, Math.max(0, Math.floor(y + blockSize / 2)));
        const pixel = ctx.getImageData(sampleX, sampleY, 1, 1).data;
        ctx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
        ctx.fillRect(x, y, blockSize, blockSize);
      }
    }
  };

  const applyPixelateAt = (cx: number, cy: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const radius = brushSize === 'S' ? 28 : brushSize === 'M' ? 46 : 70;
    const blockSize = brushSize === 'S' ? 12 : brushSize === 'M' ? 16 : 22;

    const startX = Math.max(0, Math.floor(cx - radius));
    const startY = Math.max(0, Math.floor(cy - radius));
    const endX = Math.min(CANVAS_W, Math.ceil(cx + radius));
    const endY = Math.min(CANVAS_H, Math.ceil(cy + radius));

    for (let y = startY; y < endY; y += blockSize) {
      for (let x = startX; x < endX; x += blockSize) {
        const dx = x + blockSize / 2 - cx;
        const dy = y + blockSize / 2 - cy;
        if (dx * dx + dy * dy > radius * radius) continue;

        const sampleX = Math.min(CANVAS_W - 1, Math.max(0, Math.floor(x + blockSize / 2)));
        const sampleY = Math.min(CANVAS_H - 1, Math.max(0, Math.floor(y + blockSize / 2)));
        const pixel = ctx.getImageData(sampleX, sampleY, 1, 1).data;
        ctx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
        ctx.fillRect(x, y, blockSize, blockSize);
      }
    }
  };

  const addOverlay = (item: Omit<OverlayItem, 'id'>) => {
    const newId = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setOverlays((prev) => [...prev, { ...item, id: newId }]);
    setSelectedOverlayId(newId);
  };

  // 1-Tap Auto Face-Hide places an adjustable blur box over the upper-center face region
  const handleAutoHideFace = () => {
    addOverlay({
      kind: 'shape',
      shapeKind: 'face-blur',
      xPct: 50,
      yPct: 20,
      scale: 1.15,
    });
  };

  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(event.clientX, event.clientY);

    if (activeTool === 'pixelate') {
      event.currentTarget.setPointerCapture(event.pointerId);
      pushSnapshot();
      isBrushingRef.current = true;
      applyPixelateAt(pt.x, pt.y);
      setBrushCount((c) => c + 1);
      return;
    }

    if (activeTool === 'shape') {
      addOverlay({
        kind: 'shape',
        shapeKind,
        xPct: pt.xPct,
        yPct: pt.yPct,
        scale: brushSize === 'S' ? 0.75 : brushSize === 'M' ? 1 : 1.35,
      });
      return;
    }

    addOverlay({
      kind: 'sticker',
      sticker: selectedSticker,
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: brushSize === 'S' ? 0.75 : brushSize === 'M' ? 1 : 1.35,
    });
  };

  const handleCanvasPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isBrushingRef.current || activeTool !== 'pixelate') return;
    const pt = getCanvasPoint(event.clientX, event.clientY);
    applyPixelateAt(pt.x, pt.y);
  };

  const handleCanvasPointerUp = () => {
    isBrushingRef.current = false;
  };

  const handleOverlayPointerDown = (
    item: OverlayItem,
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelectedOverlayId(item.id);
    dragStateRef.current = {
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startXPct: item.xPct,
      startYPct: item.yPct,
    };
  };

  const handleOverlayPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const container = containerRef.current;
    if (!drag || !container) return;

    const rect = container.getBoundingClientRect();
    const dxPct = ((event.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((event.clientY - drag.startClientY) / rect.height) * 100;

    setOverlays((prev) =>
      prev.map((ov) =>
        ov.id === drag.id
          ? {
              ...ov,
              xPct: Math.min(95, Math.max(5, drag.startXPct + dxPct)),
              yPct: Math.min(95, Math.max(5, drag.startYPct + dyPct)),
            }
          : ov
      )
    );
  };

  const handleOverlayPointerUp = () => {
    dragStateRef.current = null;
  };

  const selectedOverlay = overlays.find((ov) => ov.id === selectedOverlayId) ?? null;

  const updateSelectedScale = (nextScale: number) => {
    if (!selectedOverlayId) return;
    setOverlays((prev) =>
      prev.map((ov) =>
        ov.id === selectedOverlayId
          ? { ...ov, scale: Math.min(2.5, Math.max(0.5, nextScale)) }
          : ov
      )
    );
  };

  const swapSelectedMaskStyle = () => {
    if (!selectedOverlayId) return;
    setOverlays((prev) =>
      prev.map((ov) => {
        if (ov.id !== selectedOverlayId) return ov;
        if (ov.kind === 'shape' && ov.shapeKind === 'face-blur') {
          return { ...ov, kind: 'sticker', sticker: '😎', shapeKind: undefined };
        }
        return { ...ov, kind: 'shape', shapeKind: 'face-blur', sticker: undefined };
      })
    );
  };

  const removeSelectedOverlay = () => {
    if (!selectedOverlayId) return;
    setOverlays((prev) => prev.filter((ov) => ov.id !== selectedOverlayId));
    setSelectedOverlayId(null);
  };

  const handleProceed = () => {
    const baseCanvas = canvasRef.current;
    if (!baseCanvas) return;

    // Extract top 4 dominant outfit color swatches from the base canvas before flattening masks
    const extractedSwatches = extractPaletteFromCanvas(baseCanvas);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_W;
    exportCanvas.height = CANVAS_H;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(baseCanvas, 0, 0);

    overlays.forEach((ov) => {
      const cx = (ov.xPct / 100) * CANVAS_W;
      const cy = (ov.yPct / 100) * CANVAS_H;

      ctx.save();
      if (ov.kind === 'shape') {
        if (ov.shapeKind === 'face-blur') {
          const w = 160 * ov.scale;
          const h = 160 * ov.scale;
          pixelateRegionOnCtx(ctx, cx - w / 2, cy - h / 2, w, h, 20);
          ctx.strokeStyle = '#E99C5B';
          ctx.lineWidth = 3;
          ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
        } else if (ov.shapeKind === 'bar') {
          const w = 180 * ov.scale;
          const h = 58 * ov.scale;
          ctx.fillStyle = '#1E1815';
          ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
          ctx.strokeStyle = '#E99C5B';
          ctx.lineWidth = 3;
          ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
        } else if (ov.shapeKind === 'circle') {
          ctx.fillStyle = '#1E1815';
          ctx.beginPath();
          ctx.arc(cx, cy, 56 * ov.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#E99C5B';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          const size = 110 * ov.scale;
          ctx.fillStyle = '#E99C5B';
          ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
        }
      } else if (ov.sticker) {
        const fontSize = 96 * ov.scale;
        ctx.font = `${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ov.sticker, cx, cy);
      }
      ctx.restore();
    });

    onComplete(exportCanvas.toDataURL('image/jpeg', 0.92), extractedSwatches);
  };

  const totalEdits = brushCount + overlays.length;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-accent-ink">
            Mandatory Privacy Check Before Posting
          </p>
          <p className="text-[11px] text-ink-muted">
            Use 1-Tap Auto-Hide Face or drag & resize pixel masks, shapes, and stickers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleMirrorFlip}
            aria-pressed={isFlipped}
            className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
              isFlipped
                ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                : 'border-line bg-card text-ink'
            }`}
          >
            Flip Mirror
          </button>
          <button
            type="button"
            onClick={handleToggleTightCrop}
            aria-pressed={tightCrop}
            className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
              tightCrop
                ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                : 'border-line bg-card text-ink'
            }`}
          >
            4:5 Crop
          </button>
          <button
            type="button"
            onClick={handleAutoHideFace}
            className="min-h-10 rounded-lg bg-accent px-3 py-1.5 text-xs font-extrabold text-ink-on-accent hover:bg-accent-hover"
          >
            1-Tap Auto-Hide Face
          </button>
          <span className="shrink-0 rounded bg-card border border-line px-2 py-1 text-[11px] font-bold text-ink tabular-nums">
            {totalEdits} edits
          </span>
        </div>
      </div>

      {/* Interactive Canvas + Draggable/Resizable Overlays */}
      <div
        ref={containerRef}
        className="relative mx-auto max-w-[340px] aspect-[4/5] overflow-hidden rounded-xl border border-line-strong bg-[#1E1815] select-none"
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          aria-label="Privacy photo editor canvas. Drag to pixelate or tap to drop shapes and stickers."
          className={`h-full w-full touch-none ${
            activeTool === 'pixelate' ? 'cursor-crosshair' : 'cursor-copy'
          }`}
        />

        {overlays.map((ov) => {
          const isSelected = ov.id === selectedOverlayId;
          return (
            <div
              key={ov.id}
              role="button"
              tabIndex={0}
              aria-label={`Draggable ${ov.kind === 'sticker' ? ov.sticker : ov.shapeKind} overlay`}
              onPointerDown={(e) => handleOverlayPointerDown(ov, e)}
              onPointerMove={handleOverlayPointerMove}
              onPointerUp={handleOverlayPointerUp}
              onPointerCancel={handleOverlayPointerUp}
              onKeyDown={(e) => {
                if (e.key === 'Delete' || e.key === 'Backspace') {
                  setOverlays((prev) => prev.filter((item) => item.id !== ov.id));
                }
              }}
              style={{
                left: `${ov.xPct}%`,
                top: `${ov.yPct}%`,
                transform: `translate(-50%, -50%) scale(${ov.scale})`,
              }}
              className={`absolute touch-none cursor-move flex items-center justify-center ${
                isSelected ? 'ring-2 ring-accent ring-offset-2 ring-offset-[#1E1815] rounded' : ''
              }`}
            >
              {ov.kind === 'shape' && ov.shapeKind === 'face-blur' && (
                <div className="w-[74px] h-[74px] rounded-lg border-2 border-accent bg-[#1E1815]/80 backdrop-blur-md flex items-center justify-center text-[10px] font-extrabold text-accent tracking-wider">
                  BLUR
                </div>
              )}
              {ov.kind === 'shape' && ov.shapeKind === 'bar' && (
                <div className="w-[85px] h-[28px] bg-[#1E1815] border-2 border-accent" />
              )}
              {ov.kind === 'shape' && ov.shapeKind === 'circle' && (
                <div className="w-[52px] h-[52px] rounded-full bg-[#1E1815] border-2 border-accent" />
              )}
              {ov.kind === 'shape' && ov.shapeKind === 'box' && (
                <div className="w-[52px] h-[52px] bg-accent" />
              )}
              {ov.kind === 'sticker' && (
                <span className="text-[44px] leading-none pointer-events-none">{ov.sticker}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Overlay Resize, Swap & Delete Controls */}
      {selectedOverlay && (
        <div className="rounded-xl border border-accent-border bg-accent-tint p-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-1 min-w-[160px]">
            <label
              htmlFor="overlay-scale-slider"
              className="text-xs font-bold text-accent-ink shrink-0"
            >
              Resize ({Math.round(selectedOverlay.scale * 100)}%)
            </label>
            <input
              id="overlay-scale-slider"
              type="range"
              min={0.5}
              max={2.4}
              step={0.1}
              value={selectedOverlay.scale}
              onChange={(e) => updateSelectedScale(Number(e.target.value))}
              className="flex-1 accent-[#E99C5B]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={swapSelectedMaskStyle}
              className="min-h-9 rounded-md border border-accent-border bg-card px-2.5 py-1 text-xs font-semibold text-accent-ink"
            >
              Swap Mask
            </button>
            <button
              type="button"
              onClick={removeSelectedOverlay}
              className="min-h-9 rounded-md border border-terracotta-border bg-terracotta-tint px-2.5 py-1 text-xs font-bold text-terracotta-ink"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Tool Selector */}
      <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5" role="tablist" aria-label="Privacy editor tools">
            {(
              [
                { id: 'pixelate', label: 'Blur / Pixelate' },
                { id: 'shape', label: 'Shapes' },
                { id: 'sticker', label: 'Stickers' },
              ] as { id: EditorTool; label: string }[]
            ).map((tool) => (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={activeTool === tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  activeTool === tool.id
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-card text-ink'
                }`}
              >
                {tool.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {(['S', 'M', 'L'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBrushSize(sz)}
                aria-label={`Size ${sz}`}
                className={`min-h-9 w-9 rounded border text-xs font-bold ${
                  brushSize === sz
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-card text-ink'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {activeTool === 'pixelate' && (
          <p className="text-xs text-ink-muted">
            Drag directly over your face, tattoos, or background details to pixelate pixels.
          </p>
        )}

        {activeTool === 'shape' && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'bar', label: 'Censor Bar' },
                { id: 'circle', label: 'Dark Circle' },
                { id: 'box', label: 'Apricot Block' },
              ] as { id: ShapeKind; label: string }[]
            ).map((sh) => (
              <button
                key={sh.id}
                type="button"
                onClick={() => setShapeKind(sh.id)}
                className={`min-h-9 rounded-md border px-3 py-1 text-xs font-semibold ${
                  shapeKind === sh.id
                    ? 'border-accent-border bg-accent-tint text-accent-ink'
                    : 'border-line bg-card text-ink'
                }`}
              >
                {sh.label}
              </button>
            ))}
          </div>
        )}

        {activeTool === 'sticker' && (
          <div className="flex flex-wrap items-center gap-2">
            {STICKER_PRESETS.map((sticker) => (
              <button
                key={sticker}
                type="button"
                onClick={() => setSelectedSticker(sticker)}
                aria-label={`Sticker ${sticker}`}
                className={`min-h-10 w-10 rounded-lg border text-lg ${
                  selectedSticker === sticker
                    ? 'border-accent-border bg-accent-tint'
                    : 'border-line bg-card'
                }`}
              >
                {sticker}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleUndoBrush}
              disabled={undoCount === 0}
              className="min-h-9 rounded-md border border-line bg-card px-3 py-1 text-xs font-semibold text-ink disabled:opacity-40"
            >
              Undo Blur
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-9 rounded-md border border-line bg-card px-3 py-1 text-xs font-semibold text-ink-muted hover:text-terracotta-ink"
            >
              Reset Photo
            </button>
          </div>
          <button
            type="button"
            onClick={onRetake}
            className="min-h-9 rounded-md border border-line bg-card px-3 py-1 text-xs font-semibold text-ink"
          >
            Change Photo
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleProceed}
        className="w-full min-h-11 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
      >
        Confirm Privacy Edits & Continue
      </button>
    </div>
  );
};
