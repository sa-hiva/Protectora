import { Component, ElementRef, HostListener, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimalCompleto } from '../../../../core/models/animal-completo.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent {
  @Input() animal!: AnimalCompleto;
  
  descripcionExpandida = false;
  isSmallScreen: boolean = window.innerWidth < 1100;
  
  @ViewChild('descripcionTexto') descripcionTexto!: ElementRef;

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.isSmallScreen = event.target.innerWidth < 1100;
   
    if (!this.isSmallScreen && this.descripcionExpandida) {
      this.descripcionExpandida = false;
      this.descripcionTexto.nativeElement.style.maxHeight = '4em';
    }
  }
  
  expandirDescripcion(): void {
    
    if (!this.isSmallScreen) {
      return;
    }
    this.descripcionExpandida = !this.descripcionExpandida;
    if (this.descripcionExpandida) {
      const scrollHeight = this.descripcionTexto.nativeElement.scrollHeight + 'px';
      this.descripcionTexto.nativeElement.style.maxHeight = scrollHeight;
    } else {
      this.descripcionTexto.nativeElement.style.maxHeight = '4em';
    }
  }
}
