import { useState, useRef, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { GalleryPair } from '../data/studioData';
import { UiStrings } from '../data/translations';
import { ResilientImage } from './ResilientImage';

interface BeforeAfterSliderProps {
  pairs: GalleryPair[];
  strings: UiStrings['gallery'];
}

export function BeforeAfterSlider({ pairs, strings }: BeforeAfterSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const activePair = pairs[activeIndex] ?? pairs[0];

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(94, Math.max(6, rawPercent));
    setPosition(clamped);
  }, []);

  if (!activePair) return null;

  return (
    <div className="space-y-6">
      {/* Interactive Preset Tabs */}
      {pairs.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 p-1 bg-[#EFE6DD] rounded-xl w-fit">
          {pairs.map((pair, idx) => (
            <button
              key={pair.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#B68D52] ${
                idx === activeIndex
                  ? 'bg-[#FFFDF9] text-[#2A211C] shadow-sm'
                  : 'text-[#6E5F55] hover:text-[#2A211C]'
              }`}
            >
              {pair.title}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Interactive Slider Frame */}
        <div className="lg:col-span-8">
          <div
            ref={containerRef}
            onPointerDown={(e) => {
              isDraggingRef.current = true;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isDraggingRef.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              isDraggingRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingRef.current = false;
            }}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#B68D52]/25 bg-[#EFE6DD] select-none cursor-ew-resize touch-none"
          >
            {/* After Image */}
            <ResilientImage
              src={activePair.afterImage}
              alt={`${activePair.title} — ${strings.afterFull}`}
              className="absolute inset-0 w-full h-full object-cover"
              fallbackTitle={strings.afterFull}
            />

            {/* Before Image */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <ResilientImage
                src={activePair.beforeImage}
                alt={`${activePair.title} — ${strings.beforeFull}`}
                className="absolute inset-0 w-full h-full object-cover"
                fallbackTitle={strings.beforeFull}
              />
            </div>

            {/* Contrast Scrim & Clean Labels */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#2A211C]/75 via-[#2A211C]/25 to-transparent" />
            <div className="pointer-events-none absolute bottom-4 left-5 text-xs font-medium tracking-wide text-[#FFFDF9]/95">
              {strings.beforeFull}
            </div>
            <div className="pointer-events-none absolute bottom-4 right-5 text-xs font-medium tracking-wide text-[#FFFDF9]/95">
              {strings.afterFull}
            </div>

            {/* Divider Line & Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[#FFFDF9] shadow-[0_0_12px_rgba(42,33,28,0.45)]"
              style={{ left: `${position}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFFDF9] border border-[#B68D52]/60 shadow-md flex items-center justify-center text-[#2A211C]">
                <MoveHorizontal className="w-4 h-4 stroke-[1.75]" />
              </div>
            </div>
          </div>

          {/* Accessible Range Input */}
          <div className="mt-3 flex items-center gap-3 text-xs text-[#6E5F55]">
            <span className="whitespace-nowrap">{strings.beforeShort}</span>
            <input
              type="range"
              min={6}
              max={94}
              value={Math.round(position)}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label={strings.sliderAriaLabel}
              className="w-full accent-[#B68D52] cursor-pointer"
            />
            <span className="whitespace-nowrap">{strings.afterShort}</span>
          </div>
        </div>

        {/* Editorial Details */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl p-6 sm:p-8">
          <div className="space-y-4">
            <div className="text-xs font-medium text-[#96703B]">
              {activePair.procedure}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#2A211C] leading-snug">
              {activePair.title}
            </h3>
            <p className="text-sm sm:text-base text-[#6E5F55] leading-relaxed">
              {activePair.caption}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-[#B68D52]/15 space-y-2 text-xs text-[#6E5F55]">
            <div>{strings.sliderHint}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
