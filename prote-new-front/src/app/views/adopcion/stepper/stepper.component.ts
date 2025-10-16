import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.scss'
})
export class StepperComponent {
  @Input() currentStep: number = 1;
  @Output() currentStepChange: EventEmitter<number> = new EventEmitter<number>();

  goToStep(step: number) {
    if (step >= this.currentStep) {
      return;
    } else {
      this.currentStep = step;
      this.currentStepChange.emit(this.currentStep);
    }
  }

}
