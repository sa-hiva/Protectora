import {
  Component, EventEmitter, Input, Output, ViewChild, ElementRef,
  AfterViewInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PerfilPadrinoPublicoComponent } from '../contenedor-scroll/perfil-padrino-publico/perfil-padrino-publico.component';
import { ApadrinamientoPublico } from '../../../models/apadrinamiento-publico.model';
import { PadrinoPublico } from '../../../models/padrino-publico.model';

@Component({
  selector: 'app-captura-perfil-padrino',
  standalone: true,
  imports: [CommonModule, PerfilPadrinoPublicoComponent],
  templateUrl: './captura-perfil-padrino.component.html',
  styleUrls: ['./captura-perfil-padrino.component.scss']
})
export class CapturaPerfilPadrinoComponent implements AfterViewInit {
  @Input() padrinoPublico!: PadrinoPublico;
  @Input() mostrar: string = '';
  @Input() apadrinamientosPublicos: ApadrinamientoPublico[] = [];
  @Output() imagenDescargada = new EventEmitter<void>();
  @ViewChild('perfil', { static: false }) perfilRef!: ElementRef;

  ngAfterViewInit(): void {
    // Esperamos al siguiente ciclo de Angular + carga de imágenes
    setTimeout(() => {
      this.esperarImagenes().then(() => this.capturar());
    }, 500);
  }

  private esperarImagenes(): Promise<void> {
    const images = this.perfilRef.nativeElement.querySelectorAll('img');
    const promesas: Promise<void>[] = [];

    images.forEach((img: HTMLImageElement) => {
      if (img.complete && img.naturalHeight !== 0) return;

      promesas.push(
        new Promise(resolve => {
          const finalizar = () => resolve();
          img.onload = finalizar;
          img.onerror = finalizar;
        })
      );
    });

    return Promise.all(promesas).then(() => undefined);
  }

  private capturar(): void {
    // Carga html2canvas de forma perezosa cuando se llama al método
    import('html2canvas').then(module => {
      const html2canvas = module.default;
      html2canvas(this.perfilRef.nativeElement, { useCORS: true }).then(canvas => {
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = 'perfil-padrino.png';
        link.click();
        this.imagenDescargada.emit();
      });
    }).catch(error => {
      console.error('Error al cargar html2canvas:', error);
    });
  }
}
