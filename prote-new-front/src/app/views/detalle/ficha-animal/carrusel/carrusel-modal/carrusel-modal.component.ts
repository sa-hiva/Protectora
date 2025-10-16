import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { Foto } from '../../../../../core/models/foto.model';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-carrusel-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrusel-modal.component.html',
  styleUrl: './carrusel-modal.component.scss'
})
export class CarruselModalComponent {
  @Input() isOpen: boolean = false;
  @Output() onClose: EventEmitter<void> = new EventEmitter<void>();
  @Input() fotos: Foto[] = [];
  @Input() currentSlide: number = 0;
  @Output() slideChanged: EventEmitter<number> = new EventEmitter<number>();
  urlServidorImgs = environment.apiUrl;

  closeModal(): void {
    this.isOpen = false;
    this.onClose.emit();
  }

  changeSlide(delta: number): void {
    this.currentSlide = (this.currentSlide + delta + this.fotos.length) % this.fotos.length;
    this.slideChanged.emit(this.currentSlide);
  }


  //Detectar las teclas izquierda y derecha para cambiar de imagen
  @HostListener('document:keydown', ['$event']) handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      this.changeSlide(-1);
    } else if (event.key === 'ArrowRight') {
      this.changeSlide(1);
    } else if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  //Detectar deslizar para cambiar de imagen en pantalla táctil
  startX: number = 0;
  endX: number = 0;

  @HostListener('touchstart', ['$event']) onTouchStart(event: TouchEvent) {
    this.startX = event.touches[0].screenX;
  }

  @HostListener('touchend', ['$event']) handleTouchEnd(event: TouchEvent) {
    this.endX = event.changedTouches[0].screenX;
    this.handleSwipe();
  }

  handleSwipe(): void {
    const swipeThreshold = 40;
    const swipeDistance = this.endX - this.startX;
    console.log("Se hizo un swipe de distancia ", swipeDistance);

    if (swipeDistance > swipeThreshold) {
      this.changeSlide(-1); //Swipe a la dcha -> ir a la anterior
    } else if (swipeDistance < -swipeThreshold) {
      this.changeSlide(1); //Swipe a la izda -> ir a la siguiente
    }


  }


}
