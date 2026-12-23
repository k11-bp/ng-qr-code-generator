import {AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, ViewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {qrcodegen} from '../qrcodegen';
import {CANVAS_SIZE_PRESETS, clampCanvasSize, canvasDataUrl, downloadFileName, DownloadFormat, MAX_CANVAS_SIZE, mimeTypeForFormat, MIN_CANVAS_SIZE} from './qr-download';
import {computeLayout, EccLevel, encodeErrorMessage, encodeQrPayload, IconShape, iconMayReduceScanability, modulePixel} from './qr-encode';
import {buildPayload, ContentType, emptyContentModel} from './qr-payload';
import {qrToSvg} from './qr-svg';

@Component({
  selector: 'app-qr-generator',
  imports: [FormsModule],
  templateUrl: './qr-generator.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './qr-generator.component.css',
})
export class QrGeneratorComponent implements AfterViewInit {
  @ViewChild('canvas', {static: true}) canvas!: ElementRef<HTMLCanvasElement>;

  readonly sizePresets = CANVAS_SIZE_PRESETS;
  readonly minCanvasSize = MIN_CANVAS_SIZE;
  readonly maxCanvasSize = MAX_CANVAS_SIZE;

  content = emptyContentModel();
  canvasSizeMode: 'preset' | 'custom' = 'preset';
  canvasDimension = 500;
  customCanvasSize = 500;
  quietZone = 4;
  eccLevel: EccLevel = 'H';
  qrColor = '#000000';
  backgroundColor = '#ffffff';
  iconSizePercent = 18;
  iconPadding = 4;
  iconBorderSize = 4;
  iconBorderColor = '#000000';
  iconShape: IconShape = 'rounded';
  downloadName = 'qr-code';
  downloadFormat: DownloadFormat = 'png';

  img: HTMLImageElement | undefined;
  dimension: number | undefined;
  errorMessage = '';
  iconWarning = '';
  payloadPreview = '';

  ngAfterViewInit(): void {
    this.redraw();
  }

  get contentType(): ContentType {
    return this.content.type;
  }

  onContentTypeChange(): void {
    this.redraw();
  }

  onCanvasModeChange(): void {
    if (this.canvasSizeMode === 'custom') {
      this.customCanvasSize = this.canvasDimension;
    } else if (!this.sizePresets.includes(this.canvasDimension)) {
      this.canvasDimension = 500;
    }
    this.redraw();
  }

  onPresetSizeChange(): void {
    this.redraw();
  }

  onCustomSizeChange(): void {
    this.canvasDimension = clampCanvasSize(this.customCanvasSize);
    this.customCanvasSize = this.canvasDimension;
    this.redraw();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        this.img = image;
        this.redraw();
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeIcon(fileInput?: HTMLInputElement): void {
    this.img = undefined;
    if (fileInput) {
      fileInput.value = '';
    }
    this.redraw();
  }

  currentPayload(): string {
    return buildPayload(this.content);
  }

  redraw(): void {
    const canvasEl = this.canvas?.nativeElement;
    if (!canvasEl) {
      return;
    }
    const size = clampCanvasSize(this.canvasDimension);
    this.canvasDimension = size;
    canvasEl.width = size;
    canvasEl.height = size;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
      return;
    }

    this.errorMessage = '';
    this.iconWarning = '';
    const payload = this.currentPayload();
    this.payloadPreview = payload;

    ctx.fillStyle = this.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, size, size);

    if (!payload) {
      this.dimension = undefined;
      return;
    }

    let qr: qrcodegen.QrCode;
    try {
      qr = encodeQrPayload(payload, this.eccLevel);
    } catch (error) {
      this.dimension = undefined;
      this.errorMessage = encodeErrorMessage(error);
      return;
    }

    this.dimension = qr.size;
    const layout = computeLayout(qr.size, size, this.quietZone);
    ctx.fillStyle = this.qrColor || '#000000';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.getModule(x, y)) {
          const {px, py} = modulePixel(layout, x, y);
          ctx.fillRect(px, py, layout.modulePx, layout.modulePx);
        }
      }
    }

    if (this.img) {
      if (iconMayReduceScanability(this.iconSizePercent, this.eccLevel)) {
        this.iconWarning =
          'The icon covers more of the code than this error-correction level can typically recover. Shrink the icon or raise error correction so scanners can still read the code.';
      }
      this.drawIcon(ctx, layout.modulePx, layout.offset, qr.size, layout.quietZone);
    }
  }

  private drawIcon(
    ctx: CanvasRenderingContext2D,
    modulePx: number,
    offset: number,
    qrSize: number,
    quietZone: number,
  ): void {
    if (!this.img) {
      return;
    }
    const iconModules = (qrSize * this.iconSizePercent) / 100;
    const iconPx = iconModules * modulePx;
    const pad = Math.max(0, this.iconPadding);
    const total = iconPx + pad * 2;
    const center = offset + (quietZone + qrSize / 2) * modulePx;
    const x = center - total / 2;
    const y = center - total / 2;

    ctx.save();
    this.applyIconPath(ctx, x, y, total);
    ctx.clip();
    ctx.fillStyle = this.backgroundColor || '#ffffff';
    ctx.fillRect(x, y, total, total);
    ctx.drawImage(this.img, x + pad, y + pad, iconPx, iconPx);
    ctx.restore();

    if (this.iconBorderSize > 0) {
      ctx.save();
      ctx.strokeStyle = this.iconBorderColor || '#000000';
      ctx.lineWidth = this.iconBorderSize;
      this.applyIconPath(ctx, x, y, total);
      ctx.stroke();
      ctx.restore();
    }
  }

  private applyIconPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    ctx.beginPath();
    if (this.iconShape === 'circular') {
      ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    } else if (this.iconShape === 'rounded') {
      const radius = Math.min(size * 0.18, 16);
      ctx.roundRect(x, y, size, size, radius);
    } else {
      ctx.rect(x, y, size, size);
    }
  }

  download(): void {
    const canvasEl = this.canvas?.nativeElement;
    if (!canvasEl || this.errorMessage || !this.payloadPreview) {
      return;
    }
    const name = downloadFileName(this.downloadName, this.downloadFormat);
    const link = document.createElement('a');
    link.download = name;
    if (this.downloadFormat === 'svg') {
      try {
        const qr = encodeQrPayload(this.payloadPreview, this.eccLevel);
        const svg = qrToSvg(qr, {
          quietZone: this.quietZone,
          foreground: this.qrColor || '#000000',
          background: this.backgroundColor || '#ffffff',
          icon: this.img
            ? {
                href: this.img.src,
                sizePercent: this.iconSizePercent,
                padding: this.iconPadding,
                shape: this.iconShape,
                borderSize: this.iconBorderSize,
                borderColor: this.iconBorderColor || '#000000',
              }
            : undefined,
        });
        const blob = new Blob([svg], {type: mimeTypeForFormat('svg')});
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        this.errorMessage = encodeErrorMessage(error);
      }
      return;
    }
    link.href = canvasDataUrl(canvasEl, this.downloadFormat);
    link.click();
  }
}
