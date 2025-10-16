import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-vivienda',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form-vivienda.component.html',
  styleUrl: './form-vivienda.component.scss'
})
export class FormViviendaComponent {
  @Input() viviendaForm?: FormGroup;

  setPersonasHogar(i: number): void {
    const variacion = this.viviendaForm?.controls['personasHogar'].value + i;
    if (variacion >= 1) {
      this.viviendaForm?.controls['personasHogar'].setValue(variacion);
    }
  }
}
