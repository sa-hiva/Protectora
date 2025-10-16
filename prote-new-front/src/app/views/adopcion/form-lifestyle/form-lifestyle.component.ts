import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-lifestyle',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form-lifestyle.component.html',
  styleUrl: './form-lifestyle.component.scss'
})
export class FormLifestyleComponent {
  @Input() estiloVidaForm?: FormGroup;

  setHorasSolo(i: number): void {
    const variacion = this.estiloVidaForm?.controls['horasSolo'].value + i;
    if (variacion >= 0 && variacion <= 24) {
      this.estiloVidaForm?.controls['horasSolo'].setValue(variacion);
    }
  }
}
