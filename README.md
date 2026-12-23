# K11 QR code generator

Standalone Angular app that generates QR codes in the browser from typed content (text/URL, Wi-Fi, email, phone, SMS, or vCard). Codes are drawn with the vendored [Nayuki QR Code generator](https://www.nayuki.io/page/qr-code-generator-library) (`src/app/qrcodegen.ts`).

## Development server

```bash
npm install
npm start
```

Then open `http://localhost:4200/`.

## Build

```bash
npm run build
```

Production output is written to `dist/ng-qr-code-generator`.

## Tests

```bash
npm test
```

This runs the Karma unit suite once in headless Chrome.

## Options

| Area | What you can set |
| --- | --- |
| Content | Plain text/URL (textarea), Wi-Fi (`WIFI:` with WPA/WEP/nopass and hidden), email (`mailto:`), phone (`tel:`), SMS (`SMSTO:`), vCard 3.0 |
| Canvas | Preset sizes or a custom pixel size (64–2048) |
| Quiet zone | Margin in modules (default 4) |
| Error correction | Low, Medium, Quartile, High |
| Colors | QR (foreground) and background (painted, including downloads) |
| Center icon | Upload, size, padding, remove, border size/color, square/rounded/circular shape |
| Download | File name plus PNG, JPEG, or vector SVG |

A warning is shown when the icon is large relative to the selected error-correction level. Content that cannot fit in a QR code shows an error instead of crashing the UI.

## License notice (Nayuki)

QR Code generator library (TypeScript)

Copyright (c) Project Nayuki. (MIT License)
https://www.nayuki.io/page/qr-code-generator-library

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:
- The above copyright notice and this permission notice shall be included in
  all copies or substantial portions of the Software.
- The Software is provided "as is", without warranty of any kind, express or
  implied, including but not limited to the warranties of merchantability,
  fitness for a particular purpose and noninfringement. In no event shall the
  authors or copyright holders be liable for any claim, damages or other
  liability, whether in an action of contract, tort or otherwise, arising from,
  out of or in connection with the Software or the use or other dealings in the
  Software.
