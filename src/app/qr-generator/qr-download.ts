export type DownloadFormat = 'png' | 'jpeg' | 'svg';

export const MIN_CANVAS_SIZE = 64;
export const MAX_CANVAS_SIZE = 2048;
export const CANVAS_SIZE_PRESETS = [100, 200, 400, 500, 800, 1000];

export function clampCanvasSize(value: number): number {
  if (!Number.isFinite(value)) {
    return 500;
  }
  return Math.min(MAX_CANVAS_SIZE, Math.max(MIN_CANVAS_SIZE, Math.round(value)));
}

export function downloadFileName(base: string, format: DownloadFormat): string {
  const trimmed = base.trim() || 'qr-code';
  const withoutExt = trimmed.replace(/\.(png|jpe?g|svg)$/i, '');
  const sanitized = withoutExt.replace(/[/\\?%*:|"<>]/g, '_').trim() || 'qr-code';
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `${sanitized}.${ext}`;
}

export function mimeTypeForFormat(format: DownloadFormat): string {
  switch (format) {
    case 'png':
      return 'image/png';
    case 'jpeg':
      return 'image/jpeg';
    case 'svg':
      return 'image/svg+xml;charset=utf-8';
  }
}

export function canvasDataUrl(canvas: HTMLCanvasElement, format: 'png' | 'jpeg'): string {
  if (format === 'jpeg') {
    return canvas.toDataURL('image/jpeg', 0.92);
  }
  return canvas.toDataURL('image/png');
}
