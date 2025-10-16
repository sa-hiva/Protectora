import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ResumenDatosPadrinoComponent } from "../../resumen-datos-padrino/resumen-datos-padrino.component";
import { CajaLogrosComponent } from "../../caja-logros/caja-logros.component";
import { CajaApadrinadosComponent } from "../../caja-apadrinados/caja-apadrinados.component";
import { Logro } from '../../../../models/logro.model';
import { Padrino } from '../../../../models/padrino.model';

@Component({
  selector: 'app-perfil-padrino-privado',
  standalone: true,
  imports: [ResumenDatosPadrinoComponent, CajaLogrosComponent, CajaApadrinadosComponent],
  templateUrl: './perfil-padrino-privado.component.html',
  styleUrl: './perfil-padrino-privado.component.scss'
})
export class PerfilPadrinoPrivadoComponent {
  @Input() padrino!: Padrino;
  @Input() mostrar: string = 'perfil-privado';
  @Output() actualizarLogrosEnPadrino = new EventEmitter<Logro[]>();

  logrosAportacion: Logro[] = [];
  logrosTiempo: Logro[] = [];
  logrosEspeciales: Logro[] = [];
  apadrinados: string[] = [];


  ngOnInit(): void {
    console.log("El padrino es: ", this.padrino);

    if (this.padrino.logros) {
      this.organizarLogros();
    }

    this.apadrinados = this.padrino.apadrinamientos.map(apadrinamiento => apadrinamiento.fotoAnimal);

  }

  organizarLogros() {
    this.logrosAportacion = this.padrino.logros
      .filter(logro => logro.tipo === "aportacion")
      .sort((a, b) => a.id - b.id);
    this.logrosTiempo = this.padrino.logros
      .filter(logro => logro.tipo === "tiempo")
      .sort((a, b) => a.id - b.id);
    this.logrosEspeciales = this.padrino.logros
      .filter(logro => logro.tipo === "especial")
      .sort((a, b) => a.id - b.id);
  }

  actualizarLogros(logros: Logro[]) {
    this.padrino.logros = logros;
    this.organizarLogros();
  }

}
