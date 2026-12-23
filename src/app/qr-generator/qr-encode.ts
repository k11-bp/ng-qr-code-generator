import {qrcodegen} from '../qrcodegen';

export type EccLevel = 'L' | 'M' | 'Q' | 'H';
export type IconShape = 'square' | 'rounded' | 'circular';

export function eccToNayuki(level: EccLevel): qrcodegen.QrCode.Ecc {
  switch (level) {
    case 'L':
      return qrcodegen.QrCode.Ecc.LOW;
    case 'M':
      return qrcodegen.QrCode.Ecc.MEDIUM;
    case 'Q':
      return qrcodegen.QrCode.Ecc.QUARTILE;
    case 'H':
      return qrcodegen.QrCode.Ecc.HIGH;
  }
}

/** Approximate fraction of codewords that can be recovered at each ECC level. */
export function eccRecoveryFraction(level: EccLevel): number {
  switch (level) {
    case 'L':
      return 0.07;
    case 'M':
      return 0.15;
    case 'Q':
      return 0.25;
    case 'H':
      return 0.30;
  }
}

export function iconCoverageFraction(iconSizePercent: number): number {
  const side = Math.max(0, iconSizePercent) / 100;
  return side * side;
}

export function iconMayReduceScanability(iconSizePercent: number, ecc: EccLevel): boolean {
  return iconCoverageFraction(iconSizePercent) > eccRecoveryFraction(ecc);
}

export interface QrLayout {
  qrSize: number;
  quietZone: number;
  totalModules: number;
  modulePx: number;
  offset: number;
  canvasSize: number;
}

export function computeLayout(qrSize: number, canvasSize: number, quietZone: number): QrLayout {
  const zone = Math.max(0, Math.round(quietZone));
  const totalModules = qrSize + zone * 2;
  const modulePx = Math.max(1, Math.floor(canvasSize / totalModules));
  const used = modulePx * totalModules;
  const offset = Math.floor((canvasSize - used) / 2);
  return {qrSize, quietZone: zone, totalModules, modulePx, offset, canvasSize};
}

export function modulePixel(layout: QrLayout, x: number, y: number): {px: number; py: number} {
  return {
    px: layout.offset + (x + layout.quietZone) * layout.modulePx,
    py: layout.offset + (y + layout.quietZone) * layout.modulePx,
  };
}

export function encodeQrPayload(payload: string, ecc: EccLevel): qrcodegen.QrCode {
  const segs = qrcodegen.QrSegment.makeSegments(payload);
  return qrcodegen.QrCode.encodeSegments(segs, eccToNayuki(ecc), 1, 40, -1, true);
}

export function encodeErrorMessage(error: unknown): string {
  if (error instanceof RangeError && /too long/i.test(error.message)) {
    return 'Content is too long to fit in a QR code. Shorten the text or choose a lower error-correction level.';
  }
  if (error instanceof Error && error.message) {
    return `Could not generate a QR code: ${error.message}`;
  }
  return 'Could not generate a QR code.';
}
