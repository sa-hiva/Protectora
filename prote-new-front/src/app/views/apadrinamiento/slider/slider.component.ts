import { CommonModule } from '@angular/common';
import { Component, ElementRef,  Input,ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.scss'
})
export class SliderComponent {
  @Input() control!: FormControl;
  @ViewChild('importeInput') importeInput!: ElementRef<HTMLInputElement>;

  min = 3;
  max = 100;

  get sliderBackground(): string {
    const value = this.control?.value || this.min;
    const percentage = ((value - this.min) / (this.max - this.min)) * 100;
    return `linear-gradient(to right, var(--secondary-color) 0%, var(--secondary-color) ${percentage}%, #CCC ${percentage}%, #CCC 100%)`;
  }

  onSliderChange(event: Event) {
    const value = +(event.target as HTMLInputElement).value;
    this.control.patchValue(value);
    this.ajustarAncho(this.importeInput.nativeElement);
  }

  corregirValor() {
    let value = Number(this.control.value);
    if (!isNaN(value)) {
      value = Math.floor(value);
      if (value < this.min) value = this.min;
      if (value > this.max) value = this.max;
      this.control.setValue(value);
    }
  }

  evitarDecimal(event: KeyboardEvent) {
    if (event.key === '.' || event.key === ',') {
      event.preventDefault();
    }
  }

  ajustarAncho(input: HTMLInputElement) {
    const tmpSpan = document.createElement('span');
    tmpSpan.style.visibility = 'hidden';
    tmpSpan.style.position = 'absolute';
    tmpSpan.style.whiteSpace = 'pre';
    tmpSpan.style.font = getComputedStyle(input).font;
    tmpSpan.textContent = input.value || '0';
    document.body.appendChild(tmpSpan);
    input.style.width = `${tmpSpan.offsetWidth + 10}px`;
    tmpSpan.remove();
  }
}