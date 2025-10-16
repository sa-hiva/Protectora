import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';


@Component({
  selector: 'app-preview-img',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preview-img.component.html',
  styleUrl: './preview-img.component.scss'
})
export class PreviewImgComponent {
  @Input() imageSrc?: string;
  @Output() eliminar = new EventEmitter<void>();

  eliminarImagen() {
    this.eliminar.emit();
  }
}
