import {ComponentFixture, TestBed} from '@angular/core/testing';
import {QrGeneratorComponent} from './qr-generator.component';
import {downloadFileName} from './qr-download';

describe('QrGeneratorComponent', () => {
  let component: QrGeneratorComponent;
  let fixture: ComponentFixture<QrGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrGeneratorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QrGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('associates labels with inputs', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const labels = Array.from(compiled.querySelectorAll('label[for]'));
    expect(labels.length).toBeGreaterThan(5);
    for (const label of labels) {
      const id = label.getAttribute('for');
      expect(compiled.querySelector(`#${id}`)).withContext(`missing input for ${id}`).not.toBeNull();
    }
  });

  it('paints an opaque background on the canvas', () => {
    const canvas = (fixture.nativeElement as HTMLElement).querySelector('canvas')!;
    const ctx = canvas.getContext('2d')!;
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    expect(pixel[0]).toBe(255);
    expect(pixel[1]).toBe(255);
    expect(pixel[2]).toBe(255);
    expect(pixel[3]).toBe(255);
  });

  it('redraws when the canvas size changes', () => {
    component.content.text = 'size-change';
    component.redraw();
    const canvas = component.canvas.nativeElement;
    expect(canvas.width).toBe(500);
    component.canvasDimension = 200;
    component.onPresetSizeChange();
    expect(canvas.width).toBe(200);
    const pixel = canvas.getContext('2d')!.getImageData(0, 0, 1, 1).data;
    expect(pixel[3]).toBe(255);
  });

  it('shows an error instead of throwing when content is too long', () => {
    component.content.text = 'x'.repeat(4000);
    expect(() => component.redraw()).not.toThrow();
    expect(component.errorMessage).toContain('too long');
    expect(component.dimension).toBeUndefined();
  });

  it('builds a live payload for the selected content type', () => {
    component.content.type = 'phone';
    component.content.phone = '555 0199';
    component.redraw();
    expect(component.payloadPreview).toBe('tel:5550199');
    expect(component.dimension).toBeGreaterThan(0);
  });

  it('uses the chosen download name and format', () => {
    expect(downloadFileName(component.downloadName, 'png')).toBe('qr-code.png');
    component.downloadName = 'ticket';
    component.downloadFormat = 'svg';
    expect(downloadFileName(component.downloadName, component.downloadFormat)).toBe('ticket.svg');
  });

  it('warns when an oversized icon is used with low error correction', () => {
    component.content.text = 'icon-warning';
    component.eccLevel = 'L';
    component.iconSizePercent = 32;
    component.img = new Image();
    component.redraw();
    expect(component.iconWarning).toContain('error-correction');
  });
});
