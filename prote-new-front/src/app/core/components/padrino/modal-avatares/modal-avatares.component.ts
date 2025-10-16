import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Padrino } from '../../../models/padrino.model';

@Component({
  selector: 'app-modal-avatares',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-avatares.component.html',
  styleUrl: './modal-avatares.component.scss'
})
export class ModalAvataresComponent {
  @Input() padrino !: Padrino;
  @Output() cerrar = new EventEmitter<void>();
  @Output() avatarSeleccionado = new EventEmitter<string>();

  urlServidorImgs = environment.apiUrl;


  avatares = [
    { src: 'imgs/avatares/01.png', alt: 'Avatar con la perra oficial de la protectora' },
    { src: 'imgs/avatares/02.png', alt: 'Avatar de gatito sorprendido' },
    { src: 'imgs/avatares/03.png', alt: 'Avatar de chihuahua con papada' },
    { src: 'imgs/avatares/04.png', alt: 'Avatar de gato mágico magiquísimo' },
    { src: 'imgs/avatares/05.png', alt: 'Avatar de perro buena onda' },
    { src: 'imgs/avatares/06.png', alt: 'Avatar gato fancy' },
    { src: 'imgs/avatares/07.png', alt: 'Avatar gato okey' },
    { src: 'imgs/avatares/08.png', alt: 'Avatar perro blanco marrón' },
    { src: 'imgs/avatares/09.png', alt: 'Avatar perro fantasma' },
  ]

  ngOnInit() {
    this.padrino.logros.forEach(logro => {
      this.avatares.push({ src: logro.imagen, alt: logro.alt })
    })
  }

  seleccionarAvatar(avatar: string) {
    this.avatarSeleccionado.emit(avatar);
  }

  cerrarModal() {
    this.cerrar.emit(); // 👈 Emite el evento para que el padre cierre el modal
  }
}
