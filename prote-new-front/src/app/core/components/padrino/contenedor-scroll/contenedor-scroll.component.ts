import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { PerfilPadrinoPublicoComponent } from "./perfil-padrino-publico/perfil-padrino-publico.component";
import { Padrino } from '../../../models/padrino.model';
import { CommonModule } from '@angular/common';
import { ModificarApadrinamientosComponent } from "./modificar-apadrinamientos/modificar-apadrinamientos.component";
import { EliminarApadrinamientosComponent } from "./eliminar-apadrinamientos/eliminar-apadrinamientos.component";
import { ApadrinamientoService } from '../../../services/apadrinamiento.service';
import { ModificarPerfilComponent } from "./modificar-perfil/modificar-perfil.component";
import { RouterModule } from '@angular/router';
import { Apadrinamiento } from '../../../models/apadrinamiento.model';
import { Logro } from '../../../models/logro.model';
import { CapturaPerfilPadrinoComponent } from "../captura-perfil-padrino/captura-perfil-padrino.component";
import { ApadrinamientoPublico } from '../../../models/apadrinamiento-publico.model';
import { PadrinoPublico } from '../../../models/padrino-publico.model';
import { PerfilPadrinoPrivadoComponent } from "./perfil-padrino-privado/perfil-padrino-privado.component";


@Component({
  selector: 'app-contenedor-scroll',
  standalone: true,
  imports: [PerfilPadrinoPublicoComponent, CommonModule, ModificarApadrinamientosComponent, EliminarApadrinamientosComponent, ModificarPerfilComponent, RouterModule, CapturaPerfilPadrinoComponent, PerfilPadrinoPrivadoComponent],
  templateUrl: './contenedor-scroll.component.html',
  styleUrl: './contenedor-scroll.component.scss'
})
export class ContenedorScrollComponent implements OnInit {
  @Input() padrinoPublico ?: PadrinoPublico;
  @Input() padrino?: Padrino;
  @Input() mostrar: string = '';
  @Output() cerrar = new EventEmitter<void>();
  descargaHecha: boolean = false;
tokenSesion = localStorage.getItem('token');
  logros: Logro[] = [];
  apadrinamientos: Apadrinamiento[] = [];
  apadrinamientosPublicos: ApadrinamientoPublico[] = [];
  capturarPerfil: boolean = false;

  perfilPropio: boolean = false;

  constructor(private readonly apadrinamientoService: ApadrinamientoService) { }

  ngOnInit() {
    this.descargaHecha = false;

    if (this.mostrar == 'perfil-publico') {
      this.obtenerApadrinamientosYLogrosPublicos();
    } else {
      this.obtenerApadrinamientosYLogrosCompletos();
    }

    if(this.tokenSesion && this.padrinoPublico?.alias){
      this.apadrinamientoService.validarPadrinoPorJwt(this.padrinoPublico?.alias).subscribe({
        next: (data) => {
          if(data.userValid){
            this.perfilPropio = true;
          } else{
            this.perfilPropio = false;
          }
        },
        error: (error) => {
          console.log("Ha habido un error obteniendo el padrino", error);
          localStorage.removeItem('token');
        }
      })
    }

  }


  obtenerApadrinamientosYLogrosPublicos() {
    if(this.padrinoPublico){
    this.apadrinamientoService.obtenerApadrinamientosYLogrosPublicos(this.padrinoPublico.id).subscribe({
      next: (data) => {
        this.apadrinamientosPublicos = data.apadrinamientosPublicos;
        this.logros = data.logros;
        this.descargaHecha = true;
        if (this.padrinoPublico) this.padrinoPublico.logros = this.logros;
      },
      error: (error) => {
        console.log("Ha habido un error descargando los apadrinamientos y logros", error)
      },
      complete: () => {
        console.log("Ya terminaste de descargar los apadrinamientos y logros del padrino")
      }
    });
  }
  }

  obtenerApadrinamientosYLogrosCompletos() {
    if(this.padrino){
    this.apadrinamientoService.obtenerApadrinamientosYLogros(this.padrino.id).subscribe({
      next: (data) => {
        this.apadrinamientos = data.apadrinamientos;
        this.logros = data.logros;
        if (this.padrino){
          this.padrino.apadrinamientos = this.apadrinamientos;
          this.padrino.logros = this.logros;
        }
        this.descargaHecha = true;
      },
      error: (error) => {
        console.log("Ha habido un error descargando los apadrinamientos y logros", error)
      },
      complete: () => {
        console.log("Ya terminaste de descargar los apadrinamientos y logros del padrino")
      }
    });
  }
  }


  actualizarPadrino(padrino: Padrino) {
    this.padrino = padrino;
    this.padrino.apadrinamientos = this.apadrinamientos;
    this.padrino.logros = this.logros;
  }

  actualizarApadrinamientos(apadrinamientos: Apadrinamiento[]) {
    this.apadrinamientos = apadrinamientos;
   if(this.padrino)
    this.actualizarPadrino(this.padrino);
  }

  actualizarLogros(logros: Logro[]) {
    this.logros = logros;
    if(this.padrino)
    this.actualizarPadrino(this.padrino);
  }

  cerrarModal() {
    this.cerrar.emit();
  }

  @ViewChild('perfil', { static: false }) perfilElement!: ElementRef;

  descargarImagen(): void {
    this.capturarPerfil = true;
  }

  imagenDescargada() {
    this.capturarPerfil = false;
  }
}
