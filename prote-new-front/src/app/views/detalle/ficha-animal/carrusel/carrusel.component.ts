import { Component, HostListener, Input } from '@angular/core';
import { Foto } from '../../../../core/models/foto.model';
import { CommonModule } from '@angular/common';
import { CarruselModalComponent } from './carrusel-modal/carrusel-modal.component';
import { environment } from '../../../../../environments/environment';


@Component({
  selector: 'app-carrusel',
  standalone: true,
  imports: [CommonModule, CarruselModalComponent],
  templateUrl: './carrusel.component.html',
  styleUrl: './carrusel.component.scss'
})
export class CarruselComponent {
  @Input() fotos: Foto[] = [];
   urlServidorImgs = environment.apiUrl;

  currentSlide: number = 0;
  isModalOpen: boolean = false;

  // Cambiar diapositiva
  changeSlide(delta: number): void {
    this.currentSlide = (this.currentSlide + delta + this.fotos.length) % this.fotos.length;
  }

  // Abrir modal
  openModal(): void {
    this.isModalOpen = true;
  }

  onModalClose(): void {
    this.isModalOpen = false;
  }

  // Ajustar la navegación de la diapositiva a la del modal
  adjustSlide(slide: number): void {
    this.currentSlide = slide;
  }

  //Detectar deslizar para cambiar de imagen en pantalla táctil
  startX: number = 0;
  endX: number = 0;

  @HostListener('touchstart', ['$event']) onTouchStart(event: TouchEvent) {
    this.startX = event.touches[0].clientX;
  }

  @HostListener('touchend', ['$event']) handleTouchEnd(event: TouchEvent) {
    this.endX = event.changedTouches[0].clientX;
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
