import {qrcodegen} from '../qrcodegen';
import {computeLayout, IconShape, modulePixel} from './qr-encode';

export interface SvgRenderOptions {
  quietZone: number;
  foreground: string;
  background: string;
  modulePx?: number;
  icon?: {
    href: string;
    sizePercent: number;
    padding: number;
    shape: IconShape;
    borderSize: number;
    borderColor: string;
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function iconGeometry(qrSize: number, sizePercent: number, padding: number, modulePx: number, offset: number, quietZone: number) {
  const iconModules = (qrSize * sizePercent) / 100;
  const iconPx = iconModules * modulePx;
  const pad = Math.max(0, padding);
  const total = iconPx + pad * 2;
  const center = offset + (quietZone + qrSize / 2) * modulePx;
  const x = center - total / 2;
  const y = center - total / 2;
  return {x, y, size: total, innerX: x + pad, innerY: y + pad, innerSize: iconPx, radius: total / 2};
}

export function qrToSvg(qr: qrcodegen.QrCode, options: SvgRenderOptions): string {
  const modulePx = options.modulePx ?? 8;
  const layout = computeLayout(qr.size, (qr.size + options.quietZone * 2) * modulePx, options.quietZone);
  const width = layout.totalModules * layout.modulePx;
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${width}" width="${width}" height="${width}" shape-rendering="crispEdges">`,
  );
  parts.push(`<rect width="100%" height="100%" fill="${escapeXml(options.background)}"/>`);
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x, y)) {
        const {px, py} = modulePixel(layout, x, y);
        parts.push(
          `<rect x="${px}" y="${py}" width="${layout.modulePx}" height="${layout.modulePx}" fill="${escapeXml(options.foreground)}"/>`,
        );
      }
    }
  }
  if (options.icon?.href) {
    const g = iconGeometry(
      qr.size,
      options.icon.sizePercent,
      options.icon.padding,
      layout.modulePx,
      layout.offset,
      layout.quietZone,
    );
    const clipId = 'qr-icon-clip';
    let clipShape: string;
    if (options.icon.shape === 'circular') {
      clipShape = `<circle cx="${g.x + g.radius}" cy="${g.y + g.radius}" r="${g.radius}"/>`;
    } else if (options.icon.shape === 'rounded') {
      const r = Math.min(g.size * 0.18, 16);
      clipShape = `<rect x="${g.x}" y="${g.y}" width="${g.size}" height="${g.size}" rx="${r}" ry="${r}"/>`;
    } else {
      clipShape = `<rect x="${g.x}" y="${g.y}" width="${g.size}" height="${g.size}"/>`;
    }
    parts.push(`<defs><clipPath id="${clipId}">${clipShape}</clipPath></defs>`);
    parts.push(
      `<g clip-path="url(#${clipId})"><rect x="${g.x}" y="${g.y}" width="${g.size}" height="${g.size}" fill="${escapeXml(options.background)}"/>` +
      `<image href="${escapeXml(options.icon.href)}" x="${g.innerX}" y="${g.innerY}" width="${g.innerSize}" height="${g.innerSize}" preserveAspectRatio="xMidYMid meet"/></g>`,
    );
    if (options.icon.borderSize > 0) {
      const sw = options.icon.borderSize;
      if (options.icon.shape === 'circular') {
        parts.push(
          `<circle cx="${g.x + g.radius}" cy="${g.y + g.radius}" r="${Math.max(0, g.radius - sw / 2)}" fill="none" stroke="${escapeXml(options.icon.borderColor)}" stroke-width="${sw}"/>`,
        );
      } else {
        const r = options.icon.shape === 'rounded' ? Math.min(g.size * 0.18, 16) : 0;
        parts.push(
          `<rect x="${g.x + sw / 2}" y="${g.y + sw / 2}" width="${Math.max(0, g.size - sw)}" height="${Math.max(0, g.size - sw)}" rx="${r}" ry="${r}" fill="none" stroke="${escapeXml(options.icon.borderColor)}" stroke-width="${sw}"/>`,
        );
      }
    }
  }
  parts.push('</svg>');
  return parts.join('');
}
