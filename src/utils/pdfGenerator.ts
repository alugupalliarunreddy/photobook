import { jsPDF } from 'jspdf';
import type { BookConfig, StudioPage } from '../types';
import { computeSpineWidthMm, FAMOUS_FONTS } from '../data/content';
import { drawSymbolOnCanvas } from '../components/CoverSymbols';

async function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawFittedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 8,
  fit: 'cover' | 'contain' = 'cover',
  posX = 50,
  posY = 50,
  zoom = 1
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  if (fit === 'contain') {
    const scale = Math.min(w / img.width, h / img.height) * zoom;
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = x + (w - dw) * (posX / 100);
    const dy = y + (h - dh) * (posY / 100);
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let baseSw = img.width;
    let baseSh = img.height;
    if (imgRatio > boxRatio) {
      baseSw = img.height * boxRatio;
    } else {
      baseSh = img.width / boxRatio;
    }
    const sw = baseSw / Math.max(1, zoom);
    const sh = baseSh / Math.max(1, zoom);
    const sx = Math.max(0, Math.min(img.width - sw, (img.width - sw) * (posX / 100)));
    const sy = Math.max(0, Math.min(img.height - sh, (img.height - sh) * (posY / 100)));
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  ctx.restore();
}

function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-26 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(31, 26, 23, 0.085)';
  ctx.font = `700 ${Math.round(Math.min(w, h) * 0.045)}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let row = -2; row <= 2; row++) {
    ctx.fillText('PREVIEW ONLY · PHOTOBOOK & CO.', 0, row * h * 0.28);
  }
  ctx.restore();
}

function wrapAlignedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign
): number {
  ctx.textAlign = align;
  const words = text.trim().split(/\s+/);
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  config: BookConfig,
  cx: number,
  y: number,
  scale = 1,
  align: CanvasTextAlign = 'center'
) {
  if (config.logoEnabled === false) return;
  const s = (config.logoSize ?? 1) * scale;
  const color = config.logoColor || config.textColor || '#ffffff';
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textAlign = align;

  if (config.logoStyle === 'monogram') {
    const r = 22 * s;
    const bx = align === 'right' ? cx - r : align === 'left' ? cx + r : cx;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(14 * s)}px "DM Sans", sans-serif`;
    ctx.fillText('p&c', bx, y + 1);
  } else if (config.logoStyle === 'emblem') {
    ctx.globalAlpha = 0.82;
    drawSymbolOnCanvas(ctx, 'sparkle', cx - 30 * s, y - 5 * s, 10 * s, color);
    ctx.font = `600 ${Math.round(16 * s)}px "DM Sans", sans-serif`;
    ctx.fillText('P&C', cx + 10 * s, y);
  } else if (config.logoStyle === 'imprint') {
    ctx.globalAlpha = 0.5;
    ctx.font = `600 ${Math.round(16 * s)}px "DM Sans", sans-serif`;
    ctx.fillText('P  &  C', cx, y);
  } else {
    ctx.globalAlpha = 0.8;
    ctx.font = `600 ${Math.round(15 * s)}px "DM Sans", sans-serif`;
    ctx.fillText('PHOTOBOOK & CO.', cx, y);
  }
  ctx.restore();
}

/** Draws ONE continuous borderless Front Cover panel into a rectangular canvas region. */
async function drawFrontCoverPanel(
  ctx: CanvasRenderingContext2D,
  config: BookConfig,
  coverFallback: string,
  ox: number,
  oy: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.fillStyle = config.coverColor || '#f8bed1';
  ctx.fillRect(ox, oy, w, h);

  const fontMeta = FAMOUS_FONTS.find((f) => f.id === config.coverFont) || FAMOUS_FONTS[0];
  const subtitleFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.subtitleFont || 'montserrat')) || fontMeta;
  const dateFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.dateFont || 'montserrat')) || fontMeta;
  const topLabelFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.topLabelFont || 'montserrat')) || fontMeta;
  const isCondensed = config.coverFont === 'anton' || config.coverFont === 'bebas';
  const align: CanvasTextAlign = config.coverTextAlign ?? 'center';
  const padX = w * 0.11;
  const textPos = config.coverTextPosition ?? 'center';
  const textOffsetX = (config.coverTextOffsetX ?? 0) * (w / 320);
  const textOffsetPx = (config.coverTextOffsetY ?? 0) * (h / 420);
  const textX = (align === 'left' ? ox + padX : align === 'right' ? ox + w - padX : ox + w / 2) + textOffsetX;
  const logoPos = config.logoPosition ?? 'back';
  const logoColor = config.logoColor || config.textColor || '#ffffff';
  const logoOffsetPx = (config.logoOffsetY ?? 0) * (h / 420);
  const symbolEnabled = config.symbolEnabled ?? false;
  const symbolPos = config.symbolPosition ?? 'below-title';
  const symbolRadius = ((config.symbolSize ?? 44) * (w / 320)) / 2;
  const symbolColor = config.symbolColor || config.textColor || '#ffffff';
  const symbolOffsetPx = (config.symbolOffsetY ?? 0) * (h / 420);
  const canvasScale = w / 320;

  const setLetterSpacing = (emVal: number, pxSize: number) => {
    const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
    if ('letterSpacing' in c) {
      c.letterSpacing = `${(emVal * pxSize).toFixed(2)}px`;
    }
  };

  // TOP SECTION: small elegant brand mark + optional subtle line of text
  let topCursor = oy + h * 0.08 + logoOffsetPx;
  if (config.logoEnabled !== false && logoPos === 'top') {
    drawBrandMark(ctx, config, ox + w / 2, topCursor, w / 800, 'center');
    topCursor += h * 0.036;
  }
  if (config.topLabelEnabled && config.topLabel) {
    const tlPx = Math.round((config.topLabelSize ?? 8.5) * canvasScale);
    const tlStyle = config.topLabelItalic && topLabelFontMeta.supportsItalic ? 'italic' : 'normal';
    ctx.save();
    ctx.fillStyle = logoColor;
    ctx.globalAlpha = 0.72;
    ctx.font = `${tlStyle} 600 ${tlPx}px ${topLabelFontMeta.family}`;
    setLetterSpacing(config.topLabelLetterSpacing ?? 0.24, tlPx);
    ctx.textAlign = 'center';
    const tlText = topLabelFontMeta.category === 'script' ? config.topLabel : config.topLabel.toUpperCase();
    ctx.fillText(tlText, ox + w / 2, topCursor);
    ctx.restore();
    topCursor += h * 0.04;
  }
  if (symbolEnabled && config.coverSymbol !== 'none' && symbolPos === 'top') {
    drawSymbolOnCanvas(ctx, config.coverSymbol, ox + w / 2, topCursor + symbolRadius * 0.7 + symbolOffsetPx, symbolRadius, symbolColor);
    topCursor += symbolRadius * 2.1;
  }

  const drawTextBlock = (startY: number): number => {
    let y = startY + textOffsetPx;
    if (symbolEnabled && config.coverSymbol !== 'none' && symbolPos === 'above-title') {
      const symX = align === 'left' ? ox + padX + symbolRadius : align === 'right' ? ox + w - padX - symbolRadius : ox + w / 2;
      drawSymbolOnCanvas(ctx, config.coverSymbol, symX, y + symbolOffsetPx, symbolRadius, symbolColor);
      y += symbolRadius * 2 + h * 0.025;
    }
    if (config.coverSubtitle) {
      const subPx = Math.round((config.subtitleSize ?? 10) * canvasScale);
      const subStyle = config.subtitleItalic && subtitleFontMeta.supportsItalic ? 'italic' : 'normal';
      ctx.save();
      ctx.fillStyle = config.textColor;
      ctx.globalAlpha = 0.84;
      ctx.font = `${subStyle} 500 ${subPx}px ${subtitleFontMeta.family}`;
      setLetterSpacing(config.subtitleLetterSpacing ?? 0.18, subPx);
      ctx.textAlign = align;
      const subStr = subtitleFontMeta.category === 'script' ? config.coverSubtitle : config.coverSubtitle.toUpperCase();
      ctx.fillText(subStr, textX, y);
      ctx.restore();
      y += h * 0.045;
    }
    const rawTitle = config.coverTitle || 'PARIS';
    const titleStr = fontMeta.uppercase ? rawTitle.toUpperCase() : rawTitle;
    const basePx = config.coverFontSize ?? (isCondensed ? 58 : fontMeta.uppercase ? 28 : 34);
    const titlePx = Math.round(basePx * canvasScale);
    const weight = config.coverFontWeight ?? (isCondensed ? 400 : config.coverFont === 'cormorant' ? 600 : fontMeta.weights[fontMeta.weights.length - 1]);
    const titleStyle = config.coverFontItalic && fontMeta.supportsItalic ? 'italic' : 'normal';
    ctx.save();
    ctx.fillStyle = config.textColor;
    ctx.font = `${titleStyle} ${weight} ${titlePx}px ${fontMeta.family}`;
    setLetterSpacing(config.coverLetterSpacing ?? (isCondensed ? 0.02 : 0), titlePx);
    y = wrapAlignedText(ctx, titleStr, textX, y, w - padX * 2, titlePx * (isCondensed ? 0.96 : fontMeta.category === 'script' ? 1.18 : 1.08), align);
    ctx.restore();
    if (config.coverDate) {
      const dtPx = Math.round((config.dateSize ?? 11) * canvasScale);
      const dtStyle = config.dateItalic && dateFontMeta.supportsItalic ? 'italic' : 'normal';
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = config.textColor;
      ctx.font = `${dtStyle} 500 ${dtPx}px ${dateFontMeta.family}`;
      setLetterSpacing(config.dateLetterSpacing ?? 0.2, dtPx);
      ctx.textAlign = align;
      const dtStr = dateFontMeta.category === 'script' ? config.coverDate : config.coverDate.toUpperCase();
      ctx.fillText(dtStr, textX, y - titlePx * (isCondensed ? 0.58 : 0.48));
      ctx.restore();
      y += h * 0.02;
    }
    if (symbolEnabled && config.coverSymbol !== 'none' && symbolPos === 'below-title' && !(config.coverPhotoEnabled ?? false)) {
      const symX = align === 'left' ? ox + padX + symbolRadius : align === 'right' ? ox + w - padX - symbolRadius : ox + w / 2;
      drawSymbolOnCanvas(ctx, config.coverSymbol, symX, y + h * 0.09 + symbolOffsetPx, symbolRadius, symbolColor);
      y += symbolRadius * 2 + h * 0.09;
    }
    return y;
  };

  const photoEnabled = config.coverPhotoEnabled ?? false;
  const photoUrl = config.coverPhotoUrl || coverFallback;

  if (photoEnabled && photoUrl) {
    const img = await loadImage(photoUrl);
    if (textPos === 'bottom') {
      const boxY = Math.max(topCursor + 8, oy + h * 0.14);
      const boxH = h * 0.52;
      if (img) {
        drawFittedPhoto(
          ctx, img, ox + padX, boxY, w - padX * 2, boxH,
          (config.coverPhotoRadius ?? 6) * (w / 320),
          config.coverPhotoFit ?? 'cover',
          config.coverPhotoX ?? 50,
          config.coverPhotoY ?? 50,
          config.coverPhotoZoom ?? 1
        );
      }
      drawTextBlock(boxY + boxH + h * 0.075);
    } else if (textPos === 'center') {
      const afterText = drawTextBlock(oy + h * 0.28);
      const boxY = Math.max(afterText + 12, oy + h * 0.45);
      const boxH = Math.max(h * 0.24, oy + h * 0.86 - boxY);
      if (img) {
        drawFittedPhoto(
          ctx, img, ox + padX, boxY, w - padX * 2, boxH,
          (config.coverPhotoRadius ?? 6) * (w / 320),
          config.coverPhotoFit ?? 'cover',
          config.coverPhotoX ?? 50,
          config.coverPhotoY ?? 50,
          config.coverPhotoZoom ?? 1
        );
      }
    } else {
      const afterText = drawTextBlock(Math.max(topCursor + h * 0.04, oy + h * 0.19));
      const boxY = Math.max(afterText + 14, oy + h * 0.36);
      const boxH = Math.max(h * 0.28, oy + h * 0.86 - boxY);
      if (img) {
        drawFittedPhoto(
          ctx, img, ox + padX, boxY, w - padX * 2, boxH,
          (config.coverPhotoRadius ?? 6) * (w / 320),
          config.coverPhotoFit ?? 'cover',
          config.coverPhotoX ?? 50,
          config.coverPhotoY ?? 50,
          config.coverPhotoZoom ?? 1
        );
      }
    }
    if (symbolEnabled && config.coverSymbol !== 'none' && symbolPos === 'below-title') {
      drawSymbolOnCanvas(ctx, config.coverSymbol, ox + w / 2, oy + h * 0.885 + symbolOffsetPx, symbolRadius, symbolColor);
    }
  } else {
    const startY =
      textPos === 'center'
        ? oy + h * 0.44
        : textPos === 'bottom'
        ? oy + h * 0.68
        : Math.max(topCursor + h * 0.09, oy + h * 0.25);
    drawTextBlock(startY);
  }

  // BOTTOM SECTION
  let bottomY = oy + h * 0.92;
  if (symbolEnabled && config.coverSymbol !== 'none' && symbolPos === 'bottom') {
    drawSymbolOnCanvas(ctx, config.coverSymbol, ox + w / 2, bottomY - symbolRadius * 1.4 + symbolOffsetPx, symbolRadius, symbolColor);
  }
  if (config.bottomText) {
    ctx.save();
    ctx.fillStyle = config.textColor || '#ffffff';
    ctx.globalAlpha = 0.72;
    ctx.font = `600 ${Math.round(w * 0.02)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(config.bottomText.toUpperCase(), ox + w / 2, bottomY - (logoPos !== 'top' ? h * 0.03 : 0));
    ctx.restore();
  }
  if (config.logoEnabled !== false && (logoPos === 'bottom-center' || logoPos === 'bottom-right')) {
    const lx = logoPos === 'bottom-right' ? ox + w - padX : ox + w / 2;
    drawBrandMark(ctx, config, lx, bottomY + logoOffsetPx, w / 800, logoPos === 'bottom-right' ? 'right' : 'center');
  }
  ctx.restore();
}

/** Draws the flat Back Cover panel (houses all brand details). */
function drawBackCoverPanel(
  ctx: CanvasRenderingContext2D,
  config: BookConfig,
  ox: number,
  oy: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.fillStyle = config.coverColor || '#f4efe6';
  ctx.fillRect(ox, oy, w, h);

  ctx.save();
  ctx.fillStyle = config.textColor || '#241e1a';
  ctx.globalAlpha = 0.6;
  ctx.font = `600 ${Math.round(w * 0.02)}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText((config.topLabel || 'HANDCRAFTED EDITION').toUpperCase(), ox + w / 2, oy + h * 0.12);
  ctx.restore();

  const fontMeta = FAMOUS_FONTS.find((f) => f.id === config.coverFont) || FAMOUS_FONTS[0];
  if (config.backCoverText) {
    ctx.fillStyle = config.textColor || '#241e1a';
    ctx.globalAlpha = 0.84;
    ctx.font = `400 ${Math.round(w * 0.028)}px ${fontMeta.id === 'anton' || fontMeta.id === 'bebas' ? '"Lora", Georgia, serif' : fontMeta.family}`;
    wrapAlignedText(ctx, config.backCoverText, ox + w / 2, oy + h * 0.48, w * 0.68, w * 0.044, 'center');
    ctx.globalAlpha = 1;
  }
  if (config.coverDate) {
    ctx.save();
    ctx.fillStyle = config.textColor || '#241e1a';
    ctx.globalAlpha = 0.62;
    ctx.font = `500 ${Math.round(w * 0.021)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(config.coverDate.toUpperCase(), ox + w / 2, oy + h * 0.6);
    ctx.restore();
  }
  drawBrandMark(ctx, config, ox + w / 2, oy + h * 0.89, w / 800, 'center');
  ctx.restore();
}

/** Draws the independent Spine strip panel (rotated vertical typography). */
function drawSpinePanel(
  ctx: CanvasRenderingContext2D,
  config: BookConfig,
  ox: number,
  oy: number,
  w: number,
  h: number
) {
  const spineColor = config.spineLinked === false && config.spineColor ? config.spineColor : config.coverColor || '#f4efe6';
  const spineTextColor = config.spineLinked === false && config.spineTextColor ? config.spineTextColor : config.textColor || '#241e1a';
  const spineFontMeta = FAMOUS_FONTS.find((f) => f.id === (config.spineFont || config.coverFont)) || FAMOUS_FONTS[0];

  ctx.save();
  ctx.fillStyle = spineColor;
  ctx.fillRect(ox, oy, w, h);

  if (config.spineTextEnabled !== false) {
    const label = `${config.spineText || config.coverTitle}${config.spineDate ? `  ·  ${config.spineDate}` : ''}`;
    const align = config.spineTextAlign ?? 'center';
    const textY = align === 'top' ? oy + h * 0.14 : align === 'bottom' ? oy + h * 0.86 : oy + h / 2;
    ctx.save();
    ctx.translate(ox + w / 2, textY);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = spineTextColor;
    ctx.font = `600 ${Math.max(12, Math.min(w * 0.42, (config.spineFontSize ?? 12) * 1.9))}px ${spineFontMeta.family}`;
    ctx.textAlign = align === 'top' ? 'right' : align === 'bottom' ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spineFontMeta.uppercase ? label.toUpperCase() : label, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** Generates a flat print-layout cover spread (Back + Spine + Front + Bleed/Fold Guides). */
export async function renderFlatCoverSpreadCanvas(
  config: BookConfig,
  coverFallback: string
): Promise<HTMLCanvasElement> {
  const widthMm = config.bookWidth ?? 210;
  const heightMm = config.bookHeight ?? 280;
  const spineMm = config.bookThickness ?? computeSpineWidthMm(config.pages || 24, config.binding || 'layflat');
  const bleedMm = 6;

  const totalMmW = bleedMm + widthMm + spineMm + widthMm + bleedMm;
  const totalMmH = bleedMm + heightMm + bleedMm;
  const scale = 1200 / totalMmW;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(totalMmW * scale);
  canvas.height = Math.round(totalMmH * scale);
  const ctx = canvas.getContext('2d')!;

  // Bleed surround
  ctx.fillStyle = '#ebe6df';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bx = bleedMm * scale;
  const by = bleedMm * scale;
  const cw = widthMm * scale;
  const ch = heightMm * scale;
  const sw = spineMm * scale;

  drawBackCoverPanel(ctx, config, bx, by, cw, ch);
  drawSpinePanel(ctx, config, bx + cw, by, sw, ch);
  await drawFrontCoverPanel(ctx, config, coverFallback, bx + cw + sw, by, cw, ch);

  // Print-safe fold & trim dashed lines
  ctx.save();
  ctx.strokeStyle = 'rgba(184, 58, 44, 0.55)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx + cw, 0); ctx.lineTo(bx + cw, canvas.height);
  ctx.moveTo(bx + cw + sw, 0); ctx.lineTo(bx + cw + sw, canvas.height);
  ctx.stroke();
  ctx.strokeRect(bx, by, cw * 2 + sw, ch);
  ctx.restore();

  // Production spec caption
  ctx.fillStyle = '#353535';
  ctx.font = '600 13px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `FLAT COVER PRINT LAYOUT  ·  Back (${widthMm}mm)  |  Spine (${spineMm}mm)  |  Front (${widthMm}mm)  ·  Height: ${heightMm}mm  ·  ${bleedMm}mm Bleed`,
    canvas.width / 2,
    by - 6
  );

  drawWatermark(ctx, canvas.width, canvas.height);
  return canvas;
}

/** Renders standalone Front Cover Proof canvas. */
export async function renderCoverCanvas(
  config: BookConfig,
  coverPhotoFallback: string,
  width = 800,
  height = 1040
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  await drawFrontCoverPanel(ctx, config, coverPhotoFallback, 0, 0, width, height);
  drawWatermark(ctx, width, height);
  return canvas;
}

/** Renders standalone Back Cover Proof canvas. */
export function renderBackCoverCanvas(config: BookConfig, width = 800, height = 1040): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  drawBackCoverPanel(ctx, config, 0, 0, width, height);
  drawWatermark(ctx, width, height);
  return canvas;
}

/** Renders a single interior page (1, 2, 3, 4 photos or story page). */
export async function renderInteriorPageCanvas(
  page: StudioPage,
  pageNumber: number,
  config: BookConfig,
  width = 800,
  height = 1040
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = page.bgColor || config.pageBlockColor || '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const fontMeta = FAMOUS_FONTS.find((f) => f.id === config.coverFont) || FAMOUS_FONTS[0];
  const pad = 54;
  const validPhotos = page.photos.filter(Boolean);
  const topY = page.heading ? 120 : 62;
  const captionSpace = page.body ? 140 : 78;
  const gridH = height - topY - captionSpace;
  const gridW = width - pad * 2;

  if (page.heading) {
    ctx.fillStyle = '#353535';
    ctx.font = `700 32px ${fontMeta.family}`;
    ctx.textAlign = 'center';
    ctx.fillText(page.heading, width / 2, 82);
  }

  const slots = page.layout === 'text-story' ? [] : page.photos;
  const count = slots.length;

  const drawSlot = async (url: string | undefined, x: number, y: number, w: number, h: number) => {
    if (!url) {
      ctx.save();
      ctx.fillStyle = '#f4f4f4';
      ctx.strokeStyle = '#d0d0d0';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }
    const img = await loadImage(url);
    if (img) drawFittedPhoto(ctx, img, x, y, w, h, 8);
  };

  if (page.layout === 'text-story' || count === 0) {
    if (config.coverSymbol !== 'none') {
      drawSymbolOnCanvas(ctx, config.coverSymbol, width / 2, height * 0.34, 24, '#474747');
    }
    ctx.fillStyle = '#353535';
    ctx.font = `700 44px ${fontMeta.family}`;
    wrapAlignedText(ctx, page.heading || `Chapter ${pageNumber}`, width / 2, height * 0.44, width - 160, 54, 'center');
    ctx.fillStyle = '#7a7a7a';
    ctx.font = `400 22px "DM Sans", sans-serif`;
    wrapAlignedText(ctx, page.body || 'Every photograph holds a story worth keeping forever.', width / 2, height * 0.56, width - 180, 34, 'center');
  } else if (count === 1) {
    await drawSlot(slots[0]?.url, pad, topY, gridW, gridH);
  } else if (count === 2) {
    const gap = 22;
    const h = (gridH - gap) / 2;
    await drawSlot(slots[0]?.url, pad, topY, gridW, h);
    await drawSlot(slots[1]?.url, pad, topY + h + gap, gridW, h);
  } else if (count === 3) {
    const gap = 18;
    const topH = gridH * 0.56;
    const botH = gridH - topH - gap;
    const halfW = (gridW - gap) / 2;
    await drawSlot(slots[0]?.url, pad, topY, gridW, topH);
    await drawSlot(slots[1]?.url, pad, topY + topH + gap, halfW, botH);
    await drawSlot(slots[2]?.url, pad + halfW + gap, topY + topH + gap, halfW, botH);
  } else {
    const gap = 18;
    const cellW = (gridW - gap) / 2;
    const cellH = (gridH - gap) / 2;
    await drawSlot(slots[0]?.url, pad, topY, cellW, cellH);
    await drawSlot(slots[1]?.url, pad + cellW + gap, topY, cellW, cellH);
    await drawSlot(slots[2]?.url, pad, topY + cellH + gap, cellW, cellH);
    await drawSlot(slots[3]?.url, pad + cellW + gap, topY + cellH + gap, cellW, cellH);
  }

  if (page.layout !== 'text-story' && (page.body || (validPhotos.length === 1 && validPhotos[0]?.caption))) {
    const caption = page.body || validPhotos[0]?.caption || '';
    ctx.fillStyle = '#474747';
    ctx.font = `italic 21px "Lora", Georgia, serif`;
    wrapAlignedText(ctx, caption, width / 2, height - 92, width - 140, 28, 'center');
  }

  ctx.fillStyle = '#8e8e8e';
  ctx.font = `500 14px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`— ${pageNumber} —`, width / 2, height - 30);

  drawWatermark(ctx, width, height);
  return canvas;
}

export interface GeneratedPdfResult {
  pageCount: number;
  byteLength: number;
  spineMm: number;
  widthMm: number;
  heightMm: number;
  labels: string[];
  previewCanvases: HTMLCanvasElement[];
}

/**
 * Generates a real watermarked jsPDF document from editable design data
 * (never from a 3D screenshot): Flat Cover Spread (Back + Spine + Front),
 * Front Cover, Back Cover, and every Interior Page.
 */
export async function generateProtectedPdf(
  config: BookConfig,
  pages: StudioPage[],
  coverPhotoFallback: string
): Promise<GeneratedPdfResult> {
  // Ensure loaded SIL-OFL Google Fonts are ready for Canvas 2D typography rendering
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Fallback gracefully to system serif/sans if offline
  }

  const widthMm = config.bookWidth ?? 210;
  const heightMm = config.bookHeight ?? 280;
  const spineMm = config.bookThickness ?? computeSpineWidthMm(config.pages || 24, config.binding || 'layflat');
  const spreadW = widthMm * 2 + spineMm + 12;
  const spreadH = heightMm + 12;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [spreadW, spreadH] });
  const spreadCanvas = await renderFlatCoverSpreadCanvas(config, coverPhotoFallback);
  doc.addImage(spreadCanvas.toDataURL('image/jpeg', 0.84), 'JPEG', 0, 0, spreadW, spreadH);

  const frontCanvas = await renderCoverCanvas(config, coverPhotoFallback);
  doc.addPage([widthMm, heightMm], widthMm > heightMm ? 'landscape' : 'portrait');
  doc.addImage(frontCanvas.toDataURL('image/jpeg', 0.84), 'JPEG', 0, 0, widthMm, heightMm);

  const backCanvas = renderBackCoverCanvas(config);
  doc.addPage([widthMm, heightMm], widthMm > heightMm ? 'landscape' : 'portrait');
  doc.addImage(backCanvas.toDataURL('image/jpeg', 0.84), 'JPEG', 0, 0, widthMm, heightMm);

  const labels: string[] = ['Cover Spread', 'Front Cover', 'Back Cover'];
  const previewCanvases: HTMLCanvasElement[] = [spreadCanvas, frontCanvas, backCanvas];

  for (let i = 0; i < pages.length; i++) {
    doc.addPage([widthMm, heightMm], widthMm > heightMm ? 'landscape' : 'portrait');
    const pgCanvas = await renderInteriorPageCanvas(pages[i], i + 1, config);
    doc.addImage(pgCanvas.toDataURL('image/jpeg', 0.82), 'JPEG', 0, 0, widthMm, heightMm);
    labels.push(`Page ${i + 1}`);
    previewCanvases.push(pgCanvas);
  }

  const buffer = doc.output('arraybuffer');
  return {
    pageCount: previewCanvases.length,
    byteLength: buffer.byteLength,
    spineMm,
    widthMm,
    heightMm,
    labels,
    previewCanvases,
  };
}
