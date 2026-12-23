import {ChangeDetectionStrategy, Component} from '@angular/core';
import {QrGeneratorComponent} from './qr-generator/qr-generator.component';

@Component({
  selector: 'app-root',
  imports: [QrGeneratorComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'ng-qr-code-generator';
}
