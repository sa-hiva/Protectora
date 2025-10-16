import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Apadrinamiento } from '../../../models/apadrinamiento.model';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../../environments/environment';
import { Router } from '@angular/router';
import { ApadrinamientoService } from '../../../services/apadrinamiento.service';

@Component({
  selector: 'app-apadrinamiento-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './apadrinamiento-card.component.html',
  styleUrl: './apadrinamiento-card.component.scss'
})
export class ApadrinamientoCardComponent implements OnInit {
  @Input() apadrinamiento!: Apadrinamiento;
  @Input() accion: string = 'editar';
  @Output() apadrinamientosActualizados = new EventEmitter<Apadrinamiento[]>();

  urlServidorImgs = environment.apiUrl;

  modalEliminar: boolean = false;
  constructor(private readonly router: Router, private readonly apadrinamientoService: ApadrinamientoService) { }

  editarApadrinamiento() {
    //NAVERGAR A MODIFICAR APADRINAMIENTO
    this.router.navigate(['apadrinar/modificar', this.apadrinamiento.nombreAnimal,this.apadrinamiento.animalId]);
  }

  ngOnInit() {
     console.log(this.apadrinamiento);
    }



  cancelarApadrinamiento() {

  if(!this.apadrinamiento.padrino){
    return;
  }
    this.apadrinamientoService.cancelarApadrinamiento(this.apadrinamiento.padrino.id, this.apadrinamiento.suscripcionId).subscribe({
      next: (data) => {
        console.log("Se ha cancelado el apadrinamiento y se reciben como respuesta estos apadrinamientos: ", data)
        this.apadrinamientosActualizados.emit(data);
        this.modalEliminar = false;
        this.enviarEmailCancelacion();

      },
      error: (error) => {
        console.log("Ha habido un error enviando la solicitud de apadrinamiento", error);
      },
      complete: () => {
        console.log("Se ha completado la solicitud de apadrinamiento.");
      }
    });
  }

  cerrarModal() {
    this.modalEliminar = false;
  }

  enviarEmailCancelacion(){
            this.apadrinamientoService.enviarEmailApadrinamiento(this.apadrinamiento.suscripcionId, 'cancelar').subscribe({
          next: (data) => {
            console.log("Se ha enviado el email de cancelacion con estos datos: ", data);
          },
          error: (error) => {
            console.log("Ha habido un error enviando el email de cancelacion", error);
          },
          complete: () => {
            console.log("Se ha completado el envio del email de cancelacion.");
          }
        });
  }



}
