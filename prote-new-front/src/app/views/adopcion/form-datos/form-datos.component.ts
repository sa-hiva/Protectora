import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-datos',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form-datos.component.html',
  styleUrl: './form-datos.component.scss'
})
export class FormDatosComponent {
  @Input() datosPersonalesForm?: FormGroup;

}
