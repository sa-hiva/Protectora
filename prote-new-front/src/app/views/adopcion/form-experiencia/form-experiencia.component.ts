import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-experiencia',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './form-experiencia.component.html',
  styleUrl: './form-experiencia.component.scss'
})
export class FormExperienciaComponent {
  @Input() experienciaForm?: FormGroup;

}
