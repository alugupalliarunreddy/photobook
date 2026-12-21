import React from 'react';
import type { CoverSymbolId } from '../types';

/**
 * Original minimalist vector SVG ornament & symbol collection for Photobook & Co.
 * Designed with clean single-stroke paths so every mark scales crisply on both
 * the 3D CSS hardcover preview and flat print-layout PDF canvas.
 */
export const CoverSymbolIcon: React.FC<{
  symbol: CoverSymbolId;
  size?: number;
  color?: string;
  strokeWidth?: number;
}> = ({ symbol, size = 24, color = 'currentColor', strokeWidth = 1.5 }) => {
  if (symbol === 'none') return null;

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (symbol) {
    case 'sparkle':
      return (
        <svg {...common}>
          <path d="M16 3L18.4 13.6L29 16L18.4 18.4L16 29L13.6 18.4L3 16L13.6 13.6Z" />
        </svg>
      );
    case 'flower':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="2.6" />
          <ellipse cx="16" cy="8.5" rx="3" ry="4.5" />
          <ellipse cx="16" cy="23.5" rx="3" ry="4.5" />
          <ellipse cx="8.5" cy="16" rx="4.5" ry="3" />
          <ellipse cx="23.5" cy="16" rx="4.5" ry="3" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M16 27C16 27 5 20.1 5 12.4C5 8.9 7.8 6.2 11.1 6.2C13.2 6.2 15 7.4 16 9.1C17 7.4 18.8 6.2 20.9 6.2C24.2 6.2 27 8.9 27 12.4C27 20.1 16 27 16 27Z" />
        </svg>
      );
    case 'rings':
      return (
        <svg {...common}>
          <circle cx="11.5" cy="16" r="6.8" />
          <circle cx="20.5" cy="16" r="6.8" />
        </svg>
      );
    case 'compass':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11.5" />
          <path d="M16 8.5L19 16L16 23.5L13 16Z" />
          <line x1="16" y1="3" x2="16" y2="5.5" />
          <line x1="16" y1="26.5" x2="16" y2="29" />
          <line x1="3" y1="16" x2="5.5" y2="16" />
          <line x1="26.5" y1="16" x2="29" y2="16" />
        </svg>
      );
    case 'plane':
      return (
        <svg {...common}>
          <path d="M4 17.5L28 7L19 25L14.5 18L4 17.5Z" />
          <line x1="14.5" y1="18" x2="28" y2="7" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common}>
          <path d="M16 28C16 20 16 11 16 5" />
          <path d="M16 12C12 11 9.5 8.5 9.5 5.5C12.5 5.5 15 8 16 12Z" />
          <path d="M16 15C20 14 22.5 11.5 22.5 8.5C19.5 8.5 17 11 16 15Z" />
          <path d="M16 20C11.5 19 8.5 16.5 8.5 13C12 13 14.8 15.8 16 20Z" />
          <path d="M16 23C20.5 22 23.5 19.5 23.5 16C20 16 17.2 18.8 16 23Z" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...common}>
          <path d="M5 23L4 11L10.5 15.5L16 8L21.5 15.5L28 11L27 23Z" />
          <line x1="6" y1="26" x2="26" y2="26" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...common}>
          <rect x="4" y="9.5" width="24" height="16" rx="3" />
          <path d="M11.5 9.5L13.2 6.5H18.8L20.5 9.5" />
          <circle cx="16" cy="17.5" r="4.5" />
          <circle cx="23.5" cy="13.5" r="0.8" fill={color} />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5" />
          <line x1="16" y1="3.5" x2="16" y2="7.5" />
          <line x1="16" y1="24.5" x2="16" y2="28.5" />
          <line x1="3.5" y1="16" x2="7.5" y2="16" />
          <line x1="24.5" y1="16" x2="28.5" y2="16" />
          <line x1="7.2" y1="7.2" x2="10" y2="10" />
          <line x1="22" y1="22" x2="24.8" y2="24.8" />
          <line x1="24.8" y1="7.2" x2="22" y2="10" />
          <line x1="10" y1="22" x2="7.2" y2="24.8" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...common}>
          <path d="M22.5 20.8A9.8 9.8 0 0 1 11.2 9.5a9.8 9.8 0 0 1 2.2-6A10.8 10.8 0 1 0 28.5 18.6a9.8 9.8 0 0 1-6 2.2Z" />
        </svg>
      );
    case 'diamond':
      return (
        <svg {...common}>
          <path d="M16 4L26.5 16L16 28L5.5 16Z" />
          <path d="M16 9.5L21 16L16 22.5L11 16Z" />
        </svg>
      );
    case 'arch':
      return (
        <svg {...common}>
          <path d="M7 27V14a9 9 0 0 1 18 0v13" />
          <line x1="4" y1="27" x2="28" y2="27" />
          <circle cx="16" cy="14" r="2.2" />
        </svg>
      );
    case 'monogram-crest':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="20" rx="10" />
          <path d="M12 20V12h3a2.5 2.5 0 0 1 0 5h-3" />
          <path d="M21.5 13.5a3.2 3.2 0 1 0 0 5" />
        </svg>
      );
    case 'burst':
      return (
        <svg {...common}>
          <line x1="16" y1="3" x2="16" y2="29" />
          <line x1="3" y1="16" x2="29" y2="16" />
          <line x1="6.8" y1="6.8" x2="25.2" y2="25.2" />
          <line x1="25.2" y1="6.8" x2="6.8" y2="25.2" />
          <circle cx="16" cy="16" r="2.2" fill={color} />
        </svg>
      );
    default:
      return null;
  }
};

/** Draws the exact matching vector symbol onto a 2D HTML canvas for flat print-layout PDFs. */
export function drawSymbolOnCanvas(
  ctx: CanvasRenderingContext2D,
  symbol: CoverSymbolId,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  if (symbol === 'none') return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.4, r * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (symbol) {
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.72);
      ctx.bezierCurveTo(-r * 1.1, r * 0.1, -r * 1.05, -r * 0.85, 0, -r * 0.25);
      ctx.bezierCurveTo(r * 1.05, -r * 0.85, r * 1.1, r * 0.1, 0, r * 0.72);
      ctx.stroke();
      break;
    }
    case 'rings': {
      ctx.beginPath();
      ctx.arc(-r * 0.34, 0, r * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.34, 0, r * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'sparkle': {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.88 : r * 0.24;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'flower': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, r * 0.2, r * 0.34, a + Math.PI / 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'diamond': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.82);
      ctx.lineTo(r * 0.7, 0);
      ctx.lineTo(0, r * 0.82);
      ctx.lineTo(-r * 0.7, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.42);
      ctx.lineTo(r * 0.34, 0);
      ctx.lineTo(0, r * 0.42);
      ctx.lineTo(-r * 0.34, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.45);
      ctx.lineTo(-r * 0.82, -r * 0.35);
      ctx.lineTo(-r * 0.28, r * 0.05);
      ctx.lineTo(0, -r * 0.52);
      ctx.lineTo(r * 0.28, r * 0.05);
      ctx.lineTo(r * 0.82, -r * 0.35);
      ctx.lineTo(r * 0.72, r * 0.45);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, r * 0.68);
      ctx.lineTo(r * 0.68, r * 0.68);
      ctx.stroke();
      break;
    }
    case 'moon': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0.35 * Math.PI, 1.65 * Math.PI, false);
      ctx.quadraticCurveTo(-r * 0.14, 0, Math.cos(0.35 * Math.PI) * r * 0.68, Math.sin(0.35 * Math.PI) * r * 0.68);
      ctx.stroke();
      break;
    }
    case 'sun': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54);
        ctx.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
        ctx.stroke();
      }
      break;
    }
    case 'compass': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(r * 0.2, 0);
      ctx.lineTo(0, r * 0.5);
      ctx.lineTo(-r * 0.2, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'leaf': {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.78);
      ctx.lineTo(0, -r * 0.72);
      ctx.stroke();
      for (const [yy, dir] of [[-0.25, -1], [-0.08, 1], [0.22, -1], [0.42, 1]] as const) {
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.3, yy * r, r * 0.26, r * 0.14, dir * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'camera': {
      ctx.strokeRect(-r * 0.76, -r * 0.44, r * 1.52, r * 0.96);
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'plane': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, r * 0.1);
      ctx.lineTo(r * 0.78, -r * 0.35);
      ctx.lineTo(r * 0.16, r * 0.62);
      ctx.lineTo(-r * 0.12, r * 0.12);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'arch': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, r * 0.72);
      ctx.lineTo(-r * 0.58, -r * 0.12);
      ctx.arc(0, -r * 0.12, r * 0.58, Math.PI, 0, false);
      ctx.lineTo(r * 0.58, r * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.76, r * 0.72);
      ctx.lineTo(r * 0.76, r * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'monogram-crest': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = `700 ${Math.round(r * 0.56)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P&C', 0, 1);
      break;
    }
    case 'burst': {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}
