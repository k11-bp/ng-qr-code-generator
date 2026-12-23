import {qrcodegen} from '../qrcodegen';
import {
  computeLayout,
  encodeErrorMessage,
  encodeQrPayload,
  iconCoverageFraction,
  iconMayReduceScanability,
  modulePixel,
} from './qr-encode';

describe('QR encoding and layout', () => {
  it('encodes text at each error-correction level', () => {
    const payload = 'https://example.com/qr-test';
    for (const ecc of ['L', 'M', 'Q', 'H'] as const) {
      const qr = encodeQrPayload(payload, ecc);
      expect(qr.size).toBeGreaterThan(0);
      let dark = 0;
      for (let y = 0; y < qr.size; y++) {
        for (let x = 0; x < qr.size; x++) {
          if (qr.getModule(x, y)) {
            dark++;
          }
        }
      }
      expect(dark).toBeGreaterThan(0);
    }
  });

  it('encodes WIFI, mailto, tel, SMSTO, and vCard payloads', () => {
    const samples = [
      'WIFI:T:WPA;S:Office;P:secret;H:false;;',
      'mailto:ops@example.com?subject=Hi',
      'tel:+15550100',
      'SMSTO:+15550100:Hello',
      'BEGIN:VCARD\nVERSION:3.0\nN:Lovelace;Ada;;;\nFN:Ada Lovelace\nEND:VCARD',
    ];
    for (const sample of samples) {
      const qr = encodeQrPayload(sample, 'M');
      expect(qr).toBeInstanceOf(qrcodegen.QrCode);
      expect(qr.size).toBeGreaterThanOrEqual(21);
    }
  });

  it('throws when content exceeds QR capacity', () => {
    const tooLong = 'x'.repeat(4000);
    expect(() => encodeQrPayload(tooLong, 'H')).toThrowError(RangeError);
  });

  it('explains overly long content', () => {
    expect(encodeErrorMessage(new RangeError('Data too long'))).toContain('too long');
    expect(encodeErrorMessage(new Error('nope'))).toContain('nope');
  });

  it('applies a quiet-zone offset in the layout', () => {
    const layout = computeLayout(21, 500, 4);
    expect(layout.totalModules).toBe(29);
    expect(layout.modulePx).toBeGreaterThan(0);
    const origin = modulePixel(layout, 0, 0);
    expect(origin.px).toBe(layout.offset + 4 * layout.modulePx);
    expect(origin.py).toBe(layout.offset + 4 * layout.modulePx);
  });

  it('warns when the icon is large relative to error correction', () => {
    expect(iconCoverageFraction(30)).toBeCloseTo(0.09, 5);
    expect(iconMayReduceScanability(30, 'L')).toBeTrue();
    expect(iconMayReduceScanability(18, 'H')).toBeFalse();
  });
});
