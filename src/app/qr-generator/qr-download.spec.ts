import {clampCanvasSize, downloadFileName, MAX_CANVAS_SIZE, mimeTypeForFormat, MIN_CANVAS_SIZE} from './qr-download';

describe('download helpers', () => {
  it('appends the correct extension and strips an existing one', () => {
    expect(downloadFileName('badge', 'png')).toBe('badge.png');
    expect(downloadFileName('badge.PNG', 'png')).toBe('badge.png');
    expect(downloadFileName('photo.jpeg', 'jpeg')).toBe('photo.jpg');
    expect(downloadFileName('mark', 'svg')).toBe('mark.svg');
  });

  it('falls back to qr-code and sanitizes unsafe characters', () => {
    expect(downloadFileName('   ', 'png')).toBe('qr-code.png');
    expect(downloadFileName('my/file:name*', 'png')).toBe('my_file_name_.png');
  });

  it('returns MIME types for each format', () => {
    expect(mimeTypeForFormat('png')).toBe('image/png');
    expect(mimeTypeForFormat('jpeg')).toBe('image/jpeg');
    expect(mimeTypeForFormat('svg')).toBe('image/svg+xml;charset=utf-8');
  });

  it('clamps custom canvas sizes', () => {
    expect(clampCanvasSize(10)).toBe(MIN_CANVAS_SIZE);
    expect(clampCanvasSize(99999)).toBe(MAX_CANVAS_SIZE);
    expect(clampCanvasSize(512.4)).toBe(512);
    expect(clampCanvasSize(Number.NaN)).toBe(500);
  });
});
