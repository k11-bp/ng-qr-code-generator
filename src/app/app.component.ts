import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {QrGeneratorComponent} from "./qr-generator/qr-generator.component";

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, QrGeneratorComponent],
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'ng-qr-code-generator';
}
