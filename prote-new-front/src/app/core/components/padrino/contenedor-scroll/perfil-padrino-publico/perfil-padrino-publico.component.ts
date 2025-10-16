import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CajaApadrinadosComponent } from "../../caja-apadrinados/caja-apadrinados.component";
import { CajaLogrosComponent } from "../../caja-logros/caja-logros.component";
import { ResumenDatosPadrinoComponent } from "../../resumen-datos-padrino/resumen-datos-padrino.component";
import { Logro } from '../../../../models/logro.model';
import { ApadrinamientoPublico } from '../../../../models/apadrinamiento-publico.model';
import { PadrinoPublico } from '../../../../models/padrino-publico.model';

@Component({
  selector: 'app-perfil-padrino-publico',
  standalone: true,
  imports: [CajaApadrinadosComponent, CajaLogrosComponent, ResumenDatosPadrinoComponent],
  templateUrl: './perfil-padrino-publico.component.html',
  styleUrl: './perfil-padrino-publico.component.scss'
})
export class PerfilPadrinoPublicoComponent implements OnInit {
  @Input() padrinoPublico !: PadrinoPublico
  @Input() mostrar: string = 'perfil-publico';
  @Input() apadrinamientosPublicos : ApadrinamientoPublico[] = []
  @Output() actualizarLogrosEnPadrino = new EventEmitter<Logro[]>();

  logrosAportacion: Logro[] = [];
  logrosTiempo: Logro[] = [];
  logrosEspeciales: Logro[] = [];
  apadrinados: string[] = [];


  ngOnInit(): void {
    console.log("El padrino publico es: ", this.padrinoPublico);

    if (this.padrinoPublico?.logros) {
      this.organizarLogros();
    }

    this.apadrinados = this.apadrinamientosPublicos.map(apadrinamiento => apadrinamiento.fotoAnimal);

  }

  organizarLogros() {
      this.logrosAportacion = this.padrinoPublico.logros
        .filter(logro => logro.tipo === "aportacion" && logro.visto === true)
        .sort((a, b) => a.id - b.id);
      this.logrosTiempo = this.padrinoPublico.logros
        .filter(logro => logro.tipo === "tiempo" && logro.visto === true)
        .sort((a, b) => a.id - b.id);
      this.logrosEspeciales = this.padrinoPublico.logros
        .filter(logro => logro.tipo === "especial" && logro.visto === true)
        .sort((a, b) => a.id - b.id);
  }


  actualizarLogros(logros: Logro[]) {
      this.padrinoPublico.logros = logros;
    this.organizarLogros();
  }


}
