import { Component, Input, OnInit } from '@angular/core';
import { Solicitud } from '../../../../core/models/solicitud.model';
import { CommonModule } from '@angular/common';
import { AdopcionService } from '../../../../core/services/adopcion.service';
import { ReferenciaAdopcion } from '../../../../core/models/referencia-adopcion.model';

@Component({
    selector: 'app-preguntas-solicitud',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './preguntas-solicitud.component.html',
    styleUrl: './preguntas-solicitud.component.scss'
})
export class PreguntasSolicitudComponent implements OnInit{
    @Input() solicitud!: Solicitud;
    @Input() solicitudesActivas!: number;
    reincidente: boolean = this.solicitudesActivas > 3;
    referencia!: ReferenciaAdopcion;

    constructor(private readonly adopcionService: AdopcionService) { }

    ngOnInit() {
        this.adopcionService.obtenerReferenciaArchivo(this.solicitud.email, this.solicitud.idAnimal).subscribe({
            next: (referencia) => {
                this.referencia = referencia;
                this.reincidente = this.solicitudesActivas > 3;
            },
            error: (error) => {
                console.error('Error al obtener la referencia de archivo:', error.error.message);
            },
            complete: () => {
                console.log('Proceso de obtención de referencia de archivo completado.');
            }
        });
    }


    avisoNumero(valor: number): string {
        if (valor > 8) {
            return 'danger';
        } else if (valor >= 5) {
            return 'warning';
        }
        return '';
    }

    iconoNumero(valor: number): string {
        if (valor > 8) {
            return '📛'; // Icono rojo para valores mayores a 5
        } else if (valor >= 5) {
            return '⚠️'; // Icono naranja para valores menores o iguales a 3
        }
        return ''; // Sin icono si está en un rango seguro
    }



}
