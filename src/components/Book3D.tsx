import React, { useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut, Move3D } from 'lucide-react';
import type { BookConfig } from '../types';
import { computeSpineWidthMm, FAMOUS_FONTS } from '../data/content';
import { CoverSymbolIcon } from './CoverSymbols';

interface Book3DProps {
  config: BookConfig;
  coverFallback: string;
  onChangeView?: (patch: { rotationX?: number; rotationY?: number; zoom?: number }) => void;
  compact?: boolean;
  showControls?: boolean;
}

const CAMERA_PRESETS = [
  { id: 'three-quarter', label: '3/4 View', rx: -8, ry: 26 },
  { id: 'front', label: 'Front', rx: 0, ry: 0 },
  { id: 'spine', label: 'Spine', rx: 0, ry: 78 },
  { id: 'back', label: 'Back', rx: -4, ry: 176 },
] as const;

export const Book3D: React.FC<Book3DProps> = ({
  config,
  coverFallback,
  onChangeView,
  compact = false,
  showControls = true,
}) => {
  const [localView, setLocalView] = useState({ rx: -8, ry: 26, zoom: 1 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; startRx: number; startRy: number }>({
    active: false,
    startX: 0,
    startY: 0,
    startRx: -8,
    startRy: 26,
  });
  const [isDragging, setIsDragging] = useState(false);

  const rx = config.rotationX ?? localView.rx;
  const ry = config.rotationY ?? localView.ry;
  const zoom = config.zoom ?? localView.zoom;

  const setView = (next: { rotationX?: number; rotationY?: number; zoom?: number }) => {
    setLocalView((prev) => ({
      rx: next.rotationX ?? prev.rx,
      ry: next.rotationY ?? prev.ry,
      zoom: next.zoom ?? prev.zoom,
    }));
    onChangeView?.(next);
  };

  // Convert physical book dimensions (mm) to crisp 3D pixel proportions
  const widthMm = config.bookWidth ?? 210;
  const heightMm = config.bookHeight ?? 280;
  const spineMm = config.bookThickness ?? computeSpineWidthMm(config.pages || 24, config.binding || 'layflat');

  const maxDisplayW = compact ? 280 : 320;
  const pxScale = maxDisplayW / Math.max(200, widthMm);
  const bookW = Math.round(widthMm * pxScale);
  const bookH = Math.round(Math.min(compact ? 370 : 430, heightMm * pxScale));
  const bookD = Math.max(24, Math.min(72, Math.round(spineMm * 1.45)));
  const halfD = bookD / 2;
  const boardOverhang = 5;
  const pageBlockH = bookH - boardOverhang * 2;
  const pageBlockW = bookW - boardOverhang;
  const pageBlockD = Math.max(12, bookD - 8);

  const coverColor = config.coverColor || '#f8bed1';
  const textColor = config.textColor || '#ffffff';
  const spineColor = config.spineLinked === false && config.spineColor ? config.spineColor : coverColor;
  const spineTextColor = config.spineLinked === false && config.spineTextColor ? config.spineTextColor : textColor;
  const pageBlockColor = config.pageBlockColor || '#f6f1e6';

  const coverFontMeta = FAMOUS_FONTS.find((f) => f.id === config.coverFont) || FAMOUS_FONTS[0];
  const subtitleFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.subtitleFont || 'montserrat')) || coverFontMeta;
  const dateFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.dateFont || 'montserrat')) || coverFontMeta;
  const topLabelFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.topLabelFont || 'montserrat')) || coverFontMeta;
  const spineFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.spineFont || config.coverFont)) || coverFontMeta;

  const isCondensed = config.coverFont === 'anton' || config.coverFont === 'bebas';
  const coverWeight = config.coverFontWeight ?? (isCondensed ? 400 : config.coverFont === 'cormorant' ? 600 : coverFontMeta.weights[coverFontMeta.weights.length - 1]);
  const coverItalic = config.coverFontItalic && coverFontMeta.supportsItalic ? 'italic' : 'normal';
  const coverFontSize = config.coverFontSize ?? (isCondensed ? 58 : coverFontMeta.uppercase ? 28 : 34);
  const coverLetterSpacing = config.coverLetterSpacing ?? (isCondensed ? 0.02 : coverFontMeta.uppercase ? 0.08 : -0.01);
  const coverAlign = config.coverTextAlign ?? 'center';
  const coverPos = config.coverTextPosition ?? 'center';
  const coverTextOffsetX = config.coverTextOffsetX ?? 0;
  const coverTextOffsetY = config.coverTextOffsetY ?? 0;

  const subtitleItalic = config.subtitleItalic && subtitleFontMeta.supportsItalic ? 'italic' : 'normal';
  const subtitleSize = config.subtitleSize ?? 10;
  const subtitleLetterSpacing = config.subtitleLetterSpacing ?? 0.18;

  const dateItalic = config.dateItalic && dateFontMeta.supportsItalic ? 'italic' : 'normal';
  const dateSize = config.dateSize ?? 11;
  const dateLetterSpacing = config.dateLetterSpacing ?? 0.2;

  const topLabelItalic = config.topLabelItalic && topLabelFontMeta.supportsItalic ? 'italic' : 'normal';
  const topLabelSize = config.topLabelSize ?? 8.5;
  const topLabelLetterSpacing = config.topLabelLetterSpacing ?? 0.24;

  // Subtle brand logo (defaults to BACK COVER so front stays ultra-minimal)
  const logoEnabled = config.logoEnabled ?? true;
  const logoPosition = config.logoPosition ?? 'back';
  const logoSize = config.logoSize ?? 1;
  const logoStyle = config.logoStyle ?? 'wordmark';
  const logoColor = config.logoColor || textColor;
  const logoOffsetY = config.logoOffsetY ?? 0;
  const topLabelEnabled = config.topLabelEnabled ?? false;
  const topLabel = config.topLabel ?? 'HANDCRAFTED EDITION';

  // Decorative SVG symbol
  const symbolEnabled = config.symbolEnabled ?? false;
  const symbolPos = config.symbolPosition ?? 'below-title';
  const symbolSize = config.symbolSize ?? 44;
  const symbolColor = config.symbolColor || textColor;
  const symbolOffsetY = config.symbolOffsetY ?? 0;

  // Optional photo layer
  const photoEnabled = config.coverPhotoEnabled ?? false;
  const photoUrl = config.coverPhotoUrl || coverFallback;
  const photoZoom = config.coverPhotoZoom ?? 1;
  const photoX = config.coverPhotoX ?? 50;
  const photoY = config.coverPhotoY ?? 50;
  const photoFit = config.coverPhotoFit ?? 'cover';
  const photoRadius = config.coverPhotoRadius ?? 6;

  // Subtle physical hardcover finish texture (NO border/frame)
  const finishTexture =
    config.finish === 'linen'
      ? 'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.028) 0px, rgba(0,0,0,0.028) 1px, transparent 1px, transparent 3px)'
      : config.finish === 'soft-touch'
      ? 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 46%, rgba(0,0,0,0.06) 100%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.035) 100%)';

  const paperLines = `repeating-linear-gradient(90deg, ${pageBlockColor} 0px, ${pageBlockColor} 2px, rgba(0,0,0,0.075) 2.5px, ${pageBlockColor} 3.5px)`;
  const paperLinesHoriz = `repeating-linear-gradient(0deg, ${pageBlockColor} 0px, ${pageBlockColor} 2px, rgba(0,0,0,0.07) 2.5px, ${pageBlockColor} 3.5px)`;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, startRx: rx, startRy: ry };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextRy = Math.max(-180, Math.min(200, Math.round(dragRef.current.startRy + dx * 0.55)));
    const nextRx = Math.max(-35, Math.min(35, Math.round(dragRef.current.startRx - dy * 0.35)));
    setView({ rotationX: nextRx, rotationY: nextRy });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const renderBrandMark = () => {
    if (!logoEnabled) return null;
    const fontSize = Math.round(9 * logoSize);
    if (logoStyle === 'monogram') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: Math.round(22 * logoSize),
            height: Math.round(22 * logoSize),
            borderRadius: 999,
            border: `1.2px solid ${logoColor}`,
            color: logoColor,
            fontSize: Math.round(7.5 * logoSize),
            fontWeight: 700,
            letterSpacing: '-0.04em',
            opacity: 0.85,
          }}
        >
          p&amp;c
        </span>
      );
    }
    if (logoStyle === 'emblem') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: logoColor,
            fontSize,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            fontWeight: 600,
            opacity: 0.82,
          }}
        >
          <CoverSymbolIcon symbol="sparkle" size={Math.round(12 * logoSize)} color={logoColor} strokeWidth={1.6} />
          P&amp;C
        </span>
      );
    }
    if (logoStyle === 'imprint') {
      return (
        <span
          style={{
            color: logoColor,
            fontSize,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            fontWeight: 600,
            opacity: 0.5,
          }}
        >
          P &amp; C
        </span>
      );
    }
    return (
      <span
        style={{
          color: logoColor,
          fontSize,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          fontWeight: 600,
          opacity: 0.8,
        }}
      >
        Photobook &amp; Co.
      </span>
    );
  };

  const renderSymbol = () => {
    if (!symbolEnabled || config.coverSymbol === 'none') return null;
    const scaled = Math.round(symbolSize * (compact ? 0.85 : 1));
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: coverAlign === 'left' ? 'flex-start' : coverAlign === 'right' ? 'flex-end' : 'center',
          transform: `translateY(${symbolOffsetY}px)`,
          transition: 'transform 0.15s ease',
        }}
      >
        <CoverSymbolIcon symbol={config.coverSymbol} size={scaled} color={symbolColor} strokeWidth={1.35} />
      </div>
    );
  };

  const flexJustify =
    coverPos === 'center' ? 'center' : coverPos === 'bottom' ? 'flex-end' : 'flex-start';

  const alignItems =
    coverAlign === 'left' ? 'flex-start' : coverAlign === 'right' ? 'flex-end' : 'center';

  const textBlock = (
    <div
      style={{
        width: '100%',
        textAlign: coverAlign,
        display: 'flex',
        flexDirection: 'column',
        alignItems,
        gap: 6,
        transform: `translate(${coverTextOffsetX}px, ${coverTextOffsetY}px)`,
        transition: 'transform 0.15s ease',
        position: 'relative',
        zIndex: 2,
      }}
    >
      {symbolPos === 'above-title' && renderSymbol()}
      {config.coverSubtitle && (
        <div
          style={{
            fontFamily: subtitleFontMeta.family,
            fontStyle: subtitleItalic,
            fontSize: compact ? Math.max(8, Math.round(subtitleSize * 0.85)) : subtitleSize,
            letterSpacing: `${subtitleLetterSpacing}em`,
            textTransform: subtitleFontMeta.category === 'script' ? 'none' : 'uppercase',
            opacity: 0.84,
            lineHeight: 1.25,
          }}
        >
          {config.coverSubtitle}
        </div>
      )}
      <div
        style={{
          fontFamily: coverFontMeta.family,
          fontStyle: coverItalic,
          fontSize: `${compact ? Math.round(coverFontSize * 0.85) : coverFontSize}px`,
          fontWeight: coverWeight,
          letterSpacing: `${coverLetterSpacing}em`,
          textTransform: coverFontMeta.uppercase ? 'uppercase' : 'none',
          lineHeight: isCondensed ? 0.96 : coverFontMeta.category === 'script' ? 1.18 : 1.08,
          wordBreak: 'break-word',
          width: '100%',
        }}
      >
        {config.coverTitle || 'PARIS'}
      </div>
      {config.coverDate && (
        <div
          style={{
            marginTop: 2,
            fontFamily: dateFontMeta.family,
            fontStyle: dateItalic,
            fontSize: compact ? Math.max(8, Math.round(dateSize * 0.85)) : dateSize,
            letterSpacing: `${dateLetterSpacing}em`,
            textTransform: dateFontMeta.category === 'script' ? 'none' : 'uppercase',
            opacity: 0.78,
          }}
        >
          {config.coverDate}
        </div>
      )}
      {symbolPos === 'below-title' && !photoEnabled && (
        <div style={{ marginTop: 18 }}>{renderSymbol()}</div>
      )}
    </div>
  );

  // Realistic soft floor shadow shifting with horizontal rotation
  const shadowOffsetX = Math.round(Math.sin((ry * Math.PI) / 180) * 32);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: 18 }}>
      {/* Interactive 3D Stage */}
      <div
        className="book3d-stage-wrap"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Interactive 3D hardcover photobook preview — drag to rotate"
        style={{
          width: '100%',
          minHeight: compact ? bookH + 70 : bookH + 110,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1400,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          position: 'relative',
          userSelect: 'none',
        }}
      >
        {/* Soft ambient floor shadow */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: compact ? 18 : 28,
            width: Math.round(bookW * 0.94 * zoom),
            height: 28,
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(25,20,16,0.28) 0%, rgba(25,20,16,0.08) 54%, transparent 80%)',
            transform: `translateX(${shadowOffsetX}px)`,
            filter: 'blur(5px)',
            transition: isDragging ? 'none' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: 'none',
          }}
        />

        {/* 3D Book Assembly */}
        <div
          style={{
            position: 'relative',
            width: bookW,
            height: bookH,
            transformStyle: 'preserve-3d',
            transform: `scale(${zoom}) rotateX(${rx}deg) rotateY(${ry}deg)`,
            transition: isDragging ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* 1. FRONT COVER — ONE continuous borderless solid hardcover surface */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: coverColor,
              backgroundImage: finishTexture,
              color: textColor,
              borderRadius: '2px 7px 7px 2px',
              transform: `translateZ(${halfD}px)`,
              backfaceVisibility: 'hidden',
              boxShadow: 'inset -1px 0 4px rgba(0,0,0,0.05)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              padding: compact ? '22px 20px 18px 26px' : '26px 24px 22px 30px',
            }}
          >
            {/* Subtle physical spine hinge crease (NOT a border/frame) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 15,
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.22) 32%, rgba(0,0,0,0.06) 52%, rgba(255,255,255,0.08) 68%, rgba(0,0,0,0) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* TOP SECTION: Only shown when user explicitly puts logo/label/symbol on FRONT */}
            {((logoEnabled && logoPosition === 'top') || topLabelEnabled || (symbolEnabled && symbolPos === 'top')) && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  marginBottom: 14,
                  position: 'relative',
                  zIndex: 1,
                  transform: `translateY(${logoOffsetY}px)`,
                  transition: 'transform 0.15s ease',
                }}
              >
                {logoEnabled && logoPosition === 'top' && renderBrandMark()}
                {topLabelEnabled && topLabel && (
                  <div
                    style={{
                      fontFamily: topLabelFontMeta.family,
                      fontStyle: topLabelItalic,
                      fontSize: compact ? Math.max(7, +(topLabelSize * 0.88).toFixed(1)) : topLabelSize,
                      letterSpacing: `${topLabelLetterSpacing}em`,
                      textTransform: topLabelFontMeta.category === 'script' ? 'none' : 'uppercase',
                      color: logoColor,
                      opacity: 0.72,
                      textAlign: 'center',
                    }}
                  >
                    {topLabel}
                  </div>
                )}
                {symbolPos === 'top' && renderSymbol()}
              </div>
            )}

            {/* CENTER SECTION: Main title, subtitle, date & optional photo/artwork */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: photoEnabled && photoUrl ? 'space-between' : flexJustify,
                gap: 14,
                position: 'relative',
                zIndex: 1,
                minHeight: 0,
              }}
            >
              {coverPos !== 'bottom' && textBlock}

              {photoEnabled && photoUrl && (
                <div
                  style={{
                    flex: coverPos === 'center' ? '0 0 44%' : 1,
                    width: '100%',
                    borderRadius: photoRadius,
                    overflow: 'hidden',
                    position: 'relative',
                    minHeight: 90,
                  }}
                >
                  <img
                    src={photoUrl}
                    alt={config.coverTitle || 'Book cover'}
                    draggable={false}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: photoFit,
                      objectPosition: `${photoX}% ${photoY}%`,
                      transform: `scale(${photoZoom})`,
                      transformOrigin: `${photoX}% ${photoY}%`,
                      transition: 'transform 0.15s ease',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              )}

              {symbolPos === 'below-title' && photoEnabled && (
                <div style={{ display: 'flex', justifyContent: 'center' }}>{renderSymbol()}</div>
              )}

              {coverPos === 'bottom' && textBlock}
            </div>

            {/* BOTTOM SECTION: Only shown when user explicitly puts symbol/bottomText/bottom logo on FRONT */}
            {((symbolEnabled && symbolPos === 'bottom') || config.bottomText || (logoEnabled && (logoPosition === 'bottom-center' || logoPosition === 'bottom-right'))) && (
              <div
                style={{
                  marginTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  alignItems:
                    logoPosition === 'bottom-right' && !config.bottomText && !(symbolEnabled && symbolPos === 'bottom')
                      ? 'flex-end'
                      : 'center',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {symbolEnabled && symbolPos === 'bottom' && renderSymbol()}
                {config.bottomText && (
                  <div
                    style={{
                      fontSize: compact ? 8 : 9,
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      opacity: 0.72,
                      textAlign: 'center',
                    }}
                  >
                    {config.bottomText}
                  </div>
                )}
                {logoEnabled && (logoPosition === 'bottom-center' || logoPosition === 'bottom-right') && (
                  <div
                    style={{
                      width: '100%',
                      textAlign: logoPosition === 'bottom-right' ? 'right' : 'center',
                      transform: `translateY(${logoOffsetY}px)`,
                    }}
                  >
                    {renderBrandMark()}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. SPINE (LEFT FACE — SEAMLESSLY MATCHING OR INDEPENDENT) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: -halfD,
              width: bookD,
              height: bookH,
              backgroundColor: spineColor,
              backgroundImage: `${finishTexture}, linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.08) 26%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.18) 100%)`,
              color: spineTextColor,
              transform: 'rotateY(-90deg)',
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
              borderRadius: '2px',
              display: 'flex',
              alignItems:
                config.spineTextAlign === 'top'
                  ? 'flex-start'
                  : config.spineTextAlign === 'bottom'
                  ? 'flex-end'
                  : 'center',
              justifyContent: 'center',
              padding: '22px 0',
              overflow: 'hidden',
            }}
          >
            {(config.spineTextEnabled ?? true) && (
              <div
                style={{
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                  fontFamily: spineFontMeta.family,
                  fontSize: `${Math.min(bookD * 0.56, config.spineFontSize ?? 13)}px`,
                  fontWeight: spineFontMeta.id === 'anton' || spineFontMeta.id === 'bebas' ? 400 : 600,
                  letterSpacing: '0.1em',
                  textTransform: spineFontMeta.uppercase ? 'uppercase' : 'none',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxHeight: bookH - 44,
                  opacity: 0.94,
                }}
              >
                {config.spineText || config.coverTitle}
                {config.spineDate ? `  ·  ${config.spineDate}` : ''}
              </div>
            )}
          </div>

          {/* 3. BACK COVER — All brand details cleanly placed on the back */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: coverColor,
              backgroundImage: `${finishTexture}, linear-gradient(90deg, rgba(0,0,0,0) 86%, rgba(0,0,0,0.14) 100%)`,
              color: textColor,
              borderRadius: '7px 2px 2px 7px',
              transform: `rotateY(180deg) translateZ(${halfD}px)`,
              backfaceVisibility: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '44px 36px 38px',
              textAlign: 'center',
            }}
          >
            <div style={{ opacity: 0.6, fontSize: 8.5, letterSpacing: '0.24em', textTransform: 'uppercase' }}>
              {config.topLabel || 'HANDCRAFTED EDITION'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              {config.backCoverText && (
                <p
                  style={{
                    fontFamily: isCondensed ? "'Lora', Georgia, serif" : coverFontMeta.family,
                    fontSize: 13,
                    lineHeight: 1.6,
                    opacity: 0.84,
                    maxWidth: '84%',
                  }}
                >
                  {config.backCoverText}
                </p>
              )}
              {config.coverDate && (
                <div style={{ fontSize: 9.5, letterSpacing: '0.22em', textTransform: 'uppercase', opacity: 0.62 }}>
                  {config.coverDate}
                </div>
              )}
            </div>
            <div style={{ opacity: 0.82 }}>{renderBrandMark()}</div>
          </div>

          {/* 4. RIGHT PAGE BLOCK (FORE-EDGE, RECESSED) */}
          <div
            style={{
              position: 'absolute',
              top: boardOverhang,
              right: boardOverhang - pageBlockD / 2,
              width: pageBlockD,
              height: pageBlockH,
              backgroundColor: pageBlockColor,
              backgroundImage: `${paperLines}, linear-gradient(180deg, rgba(0,0,0,0.1) 0%, transparent 10%, transparent 90%, rgba(0,0,0,0.12) 100%)`,
              transform: 'rotateY(90deg)',
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
              boxShadow: 'inset 0 0 8px rgba(0,0,0,0.08)',
            }}
          />

          {/* 5. TOP PAGE BLOCK EDGE */}
          <div
            style={{
              position: 'absolute',
              top: boardOverhang - pageBlockD / 2,
              left: 2,
              width: pageBlockW - 2,
              height: pageBlockD,
              backgroundColor: pageBlockColor,
              backgroundImage: `${paperLinesHoriz}, linear-gradient(90deg, rgba(0,0,0,0.12) 0%, transparent 12%, transparent 92%, rgba(0,0,0,0.08) 100%)`,
              transform: 'rotateX(90deg)',
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
            }}
          />

          {/* 6. BOTTOM PAGE BLOCK EDGE */}
          <div
            style={{
              position: 'absolute',
              bottom: boardOverhang - pageBlockD / 2,
              left: 2,
              width: pageBlockW - 2,
              height: pageBlockD,
              backgroundColor: pageBlockColor,
              backgroundImage: `${paperLinesHoriz}, linear-gradient(90deg, rgba(0,0,0,0.14) 0%, transparent 12%, transparent 92%, rgba(0,0,0,0.1) 100%)`,
              transform: 'rotateX(-90deg)',
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
            }}
          />
        </div>
      </div>

      {/* Interactive 3D Camera Controls */}
      {showControls && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            background: '#ffffff',
            border: '1px solid #e8e8e8',
            borderRadius: 100,
            padding: '6px 12px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--grain)', padding: '0 6px' }}>
            <Move3D size={14} /> Drag to rotate
          </span>
          <span style={{ width: 1, height: 18, background: '#e8e8e8' }} />
          {CAMERA_PRESETS.map((p) => {
            const active = Math.abs(rx - p.rx) < 4 && Math.abs(ry - p.ry) < 5;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setView({ rotationX: p.rx, rotationY: p.ry })}
                style={{
                  padding: '5px 12px',
                  borderRadius: 100,
                  fontSize: 12.5,
                  fontFamily: 'var(--second-font)',
                  fontWeight: 500,
                  background: active ? 'var(--dark)' : 'transparent',
                  color: active ? '#fff' : 'var(--dark)',
                  transition: 'all 0.2s',
                }}
              >
                {p.label}
              </button>
            );
          })}
          <span style={{ width: 1, height: 18, background: '#e8e8e8' }} />
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setView({ zoom: +Math.max(0.65, zoom - 0.12).toFixed(2) })}
            style={{ padding: 6, borderRadius: '50%', color: 'var(--dark)' }}
          >
            <ZoomOut size={15} />
          </button>
          <span style={{ fontSize: 12, minWidth: 36, textAlign: 'center', fontWeight: 600 }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setView({ zoom: +Math.min(1.45, zoom + 0.12).toFixed(2) })}
            style={{ padding: 6, borderRadius: '50%', color: 'var(--dark)' }}
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            aria-label="Reset 3D view"
            title="Reset 3D view"
            onClick={() => setView({ rotationX: -8, rotationY: 26, zoom: 1 })}
            style={{ padding: 6, borderRadius: '50%', color: 'var(--dark)' }}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
