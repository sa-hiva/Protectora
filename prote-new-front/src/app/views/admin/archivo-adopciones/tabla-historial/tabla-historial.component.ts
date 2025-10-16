import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AdopcionService } from '../../../../core/services/adopcion.service';
import { Archivo } from '../../../../core/models/archivo.model';

@Component({
  selector: 'app-tabla-historial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabla-historial.component.html',
  styleUrl: './tabla-historial.component.scss'
})
export class TablaHistorialComponent {
  archivoAdoptados: Archivo[] = [];

  constructor(private readonly adopcionService: AdopcionService) { }
  ngOnInit(): void {
    this.adopcionService.obtenerArchivoAdoptados().subscribe(data => this.archivoAdoptados = data);
  }

}
