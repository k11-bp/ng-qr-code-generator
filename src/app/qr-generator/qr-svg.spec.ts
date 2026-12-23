import {encodeQrPayload} from './qr-encode';
import {qrToSvg} from './qr-svg';

describe('SVG export', () => {
  it('paints a background and module rectangles', () => {
    const qr = encodeQrPayload('HELLO-SVG', 'M');
    const svg = qrToSvg(qr, {
      quietZone: 4,
      foreground: '#111111',
      background: '#eeeeee',
    });
    expect(svg.startsWith('<svg ')).toBeTrue();
    expect(svg).toContain('fill="#eeeeee"');
    expect(svg).toContain('fill="#111111"');
    expect(svg).toContain('<rect x=');
    expect(svg).toContain('</svg>');
  });

  it('embeds an icon image when provided', () => {
    const qr = encodeQrPayload('icon-svg', 'H');
    const svg = qrToSvg(qr, {
      quietZone: 4,
      foreground: '#000000',
      background: '#ffffff',
      icon: {
        href: 'data:image/png;base64,aaa',
        sizePercent: 18,
        padding: 4,
        shape: 'circular',
        borderSize: 2,
        borderColor: '#ff0000',
      },
    });
    expect(svg).toContain('<image href="data:image/png;base64,aaa"');
    expect(svg).toContain('<clipPath');
    expect(svg).toContain('<circle');
    expect(svg).toContain('stroke="#ff0000"');
  });
});
