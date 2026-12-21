import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Lock,
  ChevronLeft,
  ChevronRight,
  Palette,
  Type,
  Sparkles,
  Grid,
  Check,
  ShoppingBag,
  FileText,
} from 'lucide-react';
import type { BookConfig, CoverFontId, CoverSymbolId, ImagesPerPage, StudioPage } from '../types';
import {
  COVER_PALETTES,
  COVER_SYMBOLS,
  FAMOUS_FONTS,
  FULL_CUSTOMIZATION_FEE_INR,
} from '../data/content';
import { CoverSymbolIcon } from './CoverSymbols';
import { ActionButton } from './ActionButton';
import { generateProtectedPdf, type GeneratedPdfResult } from '../utils/pdfGenerator';

interface ProtectedPdfViewerProps {
  open: boolean;
  onClose: () => void;
  config: BookConfig;
  pages: StudioPage[];
  coverFallback: string;
  onUpdateConfig: (patch: Partial<BookConfig>) => void;
  onReflowImagesPerPage: (count: ImagesPerPage) => void;
  onUpdatePageText: (pageIdx: number, field: 'heading' | 'body', value: string) => void;
  onProceedToCart: () => void;
  unitPriceLabel: string;
}

const CanvasSlot: React.FC<{ canvas: HTMLCanvasElement }> = ({ canvas }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.innerHTML = '';
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    canvas.style.display = 'block';
    canvas.style.borderRadius = '6px';
    host.appendChild(canvas);
  }, [canvas]);
  return (
    <div
      ref={hostRef}
      className="protected-pdf-surface"
      onContextMenu={(e) => e.preventDefault()}
    />
  );
};

export const ProtectedPdfViewer: React.FC<ProtectedPdfViewerProps> = ({
  open,
  onClose,
  config,
  pages,
  coverFallback,
  onUpdateConfig,
  onReflowImagesPerPage,
  onUpdatePageText,
  onProceedToCart,
  unitPriceLabel,
}) => {
  const [pdfResult, setPdfResult] = useState<GeneratedPdfResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0); // 0 = Cover, 1..pages.length = Interior
  const [editTab, setEditTab] = useState<'page' | 'cover' | 'layout'>('page');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setGenerating(true);
    const timer = window.setTimeout(() => {
      void generateProtectedPdf(config, pages, coverFallback).then((res) => {
        if (active) {
          setPdfResult(res);
          setGenerating(false);
        }
      });
    }, 140);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, config, pages, coverFallback]);

  useEffect(() => {
    if (currentIdx > pages.length + 2) setCurrentIdx(pages.length + 2);
  }, [pages.length, currentIdx]);

  if (!open) return null;

  const activeCanvas = pdfResult?.previewCanvases[currentIdx];
  const interiorIdx = currentIdx - 3; // 0: Cover Spread, 1: Front, 2: Back, 3+: Interior
  const activePage = interiorIdx >= 0 ? pages[interiorIdx] : null;
  const maxIdx = pdfResult ? pdfResult.previewCanvases.length - 1 : pages.length + 2;
  const sizeKb = pdfResult ? Math.round(pdfResult.byteLength / 1024) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Protected PDF Preview"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(22, 18, 15, 0.88)',
        backdropFilter: 'blur(6px)',
        zIndex: 160,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          background: 'var(--ink)',
          color: '#faf6f0',
          padding: '12px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(184, 90, 58, 0.25)',
              border: '1px solid var(--terracotta)',
              color: '#ffd9cc',
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.03em',
            }}
          >
            <Lock size={13} /> VIEW-ONLY PDF · DOWNLOADS DISABLED
          </span>
          <span style={{ fontSize: 13.5, opacity: 0.85, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FileText size={14} />
            {generating
              ? 'Generating flat print-layout PDF proof...'
              : `${pdfResult?.pageCount ?? 0} sheets · ${sizeKb} KB · ${pdfResult?.widthMm}×${pdfResult?.heightMm}mm · ${pdfResult?.spineMm}mm spine`}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ActionButton variant="accent" size="xsm" onClick={onProceedToCart}>
            <ShoppingBag size={14} /> Order Book · {unitPriceLabel}
          </ActionButton>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PDF preview"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Preview + Inline Edit Drawer */}
      <div
        className="pdf-modal-grid"
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 370px',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {/* Left: Protected PDF Canvas Viewer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '22px 24px',
            overflow: 'auto',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', maxWidth: currentIdx === 0 ? 800 : 560, justifyContent: 'center' }}>
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              aria-label="Previous PDF page"
              style={{
                width: 42,
                height: 42,
                flexShrink: 0,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
                opacity: currentIdx === 0 ? 0.3 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronLeft size={20} />
            </button>

            <div
              style={{
                flex: 1,
                maxWidth: currentIdx === 0 ? 680 : 440,
                background: '#fff',
                borderRadius: 10,
                padding: 6,
                boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
                position: 'relative',
              }}
            >
              {activeCanvas ? (
                <CanvasSlot canvas={activeCanvas} />
              ) : (
                <div style={{ aspectRatio: '800 / 1040', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
                  Generating PDF proof...
                </div>
              )}
              {generating && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 6,
                    background: 'rgba(250, 246, 240, 0.72)',
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: 14,
                    color: 'var(--ink)',
                  }}
                >
                  Updating PDF proof...
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={currentIdx >= maxIdx}
              onClick={() => setCurrentIdx((i) => Math.min(maxIdx, i + 1))}
              aria-label="Next PDF page"
              style={{
                width: 42,
                height: 42,
                flexShrink: 0,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
                opacity: currentIdx >= maxIdx ? 0.3 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Page jump pills */}
          <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto', maxWidth: '100%', paddingBottom: 4 }}>
            {(pdfResult?.labels || ['Cover Spread', 'Front Cover', 'Back Cover', ...pages.map((_, idx) => `Page ${idx + 1}`)]).map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: currentIdx === idx ? 'var(--terracotta)' : 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>
            Didn&apos;t love something? Edit directly on the right — your PDF proof regenerates automatically.
          </p>
        </div>

        {/* Right: Direct In-Place PDF Editor */}
        <aside
          style={{
            background: 'var(--bg)',
            borderLeft: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--border)', background: '#fff' }}>
            {([
              { id: 'page', icon: <Type size={15} />, label: 'Page Text' },
              { id: 'cover', icon: <Palette size={15} />, label: 'Cover' },
              { id: 'layout', icon: <Grid size={15} />, label: 'Layout' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setEditTab(t.id)}
                style={{
                  padding: '13px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: editTab === t.id ? 'var(--terracotta)' : 'var(--muted)',
                  borderBottom: editTab === t.id ? '2.5px solid var(--terracotta)' : '2.5px solid transparent',
                }}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {editTab === 'page' && (
              currentIdx <= 2 ? (
                <>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                    Editing <strong>{currentIdx === 0 ? 'Flat Cover Spread' : currentIdx === 1 ? 'Front Cover' : 'Back Cover'}</strong>. Pick an interior page pill to edit page text.
                  </p>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Cover Title</label>
                    <input
                      className="pix-input"
                      value={config.coverTitle}
                      onChange={(e) => onUpdateConfig({ coverTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Cover Subtitle</label>
                    <input
                      className="pix-input"
                      value={config.coverSubtitle}
                      onChange={(e) => onUpdateConfig({ coverSubtitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Back Cover Dedication</label>
                    <textarea
                      className="pix-input"
                      rows={3}
                      value={config.backCoverText || ''}
                      placeholder="Optional quote or dedication on the back cover..."
                      onChange={(e) => onUpdateConfig({ backCoverText: e.target.value })}
                    />
                  </div>
                </>
              ) : activePage ? (
                <>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                    Adding text directly to <strong>Page {interiorIdx + 1}</strong> of {pages.length}.
                  </p>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Page Heading (optional)</label>
                    <input
                      className="pix-input"
                      placeholder="e.g. Day One in Udaipur"
                      value={activePage.heading || ''}
                      onChange={(e) => onUpdatePageText(interiorIdx, 'heading', e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Page Text / Caption</label>
                    <textarea
                      className="pix-input"
                      rows={4}
                      placeholder="Write a memory, date, quote, or vow for this page..."
                      value={activePage.body || ''}
                      onChange={(e) => onUpdatePageText(interiorIdx, 'body', e.target.value)}
                    />
                  </div>
                </>
              ) : null
            )}

            {editTab === 'cover' && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Cover Color</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
                    {COVER_PALETTES.map((pal) => (
                      <button
                        key={pal.name}
                        type="button"
                        title={pal.name}
                        onClick={() => {
                          onUpdateConfig({ coverColor: pal.bg, textColor: pal.text });
                          setCurrentIdx(0);
                        }}
                        style={{
                          height: 34,
                          borderRadius: 8,
                          background: pal.bg,
                          border: config.coverColor === pal.bg ? '2.5px solid var(--terracotta)' : '1px solid #d2c6b8',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Famous Cover Font</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {FAMOUS_FONTS.map((font) => (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ coverFont: font.id as CoverFontId });
                          setCurrentIdx(0);
                        }}
                        style={{
                          padding: '9px 12px',
                          borderRadius: 10,
                          border: config.coverFont === font.id ? '2px solid var(--terracotta)' : '1px solid var(--border)',
                          background: '#fff',
                          textAlign: 'left',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontFamily: font.family, fontSize: 17, fontWeight: 600 }}>{font.name}</span>
                        <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{font.vibe}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Cover Symbol</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
                    {COVER_SYMBOLS.map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ coverSymbol: sym.id as CoverSymbolId });
                          setCurrentIdx(0);
                        }}
                        style={{
                          padding: '8px 4px',
                          borderRadius: 9,
                          border: config.coverSymbol === sym.id ? '2px solid var(--terracotta)' : '1px solid var(--border)',
                          background: '#fff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 3,
                          fontSize: 11,
                        }}
                      >
                        {sym.id === 'none' ? <span style={{ fontSize: 15 }}>—</span> : <CoverSymbolIcon symbol={sym.id} size={16} />}
                        <span>{sym.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {editTab === 'layout' && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>
                    Images Per Page (reflows PDF instantly)
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {([1, 2, 3, 4] as ImagesPerPage[]).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onReflowImagesPerPage(n)}
                        style={{
                          padding: '14px 6px',
                          borderRadius: 12,
                          border: config.imagesPerPage === n ? '2px solid var(--terracotta)' : '1.5px solid var(--border)',
                          background: config.imagesPerPage === n ? 'var(--rose-soft)' : '#fff',
                          fontWeight: 700,
                          fontSize: 16,
                        }}
                      >
                        {n}
                        <div style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--muted)' }}>
                          {n === 1 ? 'photo' : 'photos'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Full customisation +₹500 card */}
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ fullCustomization: !config.fullCustomization })}
                  style={{
                    textAlign: 'left',
                    padding: 16,
                    borderRadius: 14,
                    border: config.fullCustomization ? '2px solid var(--terracotta)' : '1.5px solid var(--border)',
                    background: config.fullCustomization ? 'var(--gold-soft)' : '#fff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14 }}>
                      <Sparkles size={15} color="var(--terracotta)" /> Full Customisation
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--terracotta)', fontSize: 14 }}>
                      +₹{FULL_CUSTOMIZATION_FEE_INR}
                    </span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                    Our designer polishes every spread, balances colors, customizes fonts, and sends unlimited proof edits before print.
                  </p>
                  {config.fullCustomization && (
                    <div style={{ marginTop: 8, fontSize: 12, fontWeight: 600, color: 'var(--sage)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Check size={14} /> Added to this book
                    </div>
                  )}
                </button>
              </>
            )}
          </div>
        </aside>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .pdf-modal-grid { grid-template-columns: 1fr !important; overflow-y: auto !important; }
        }
      `}</style>
    </div>
  );
};
