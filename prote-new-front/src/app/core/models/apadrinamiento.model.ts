import { Padrino } from "./padrino.model";

export interface Apadrinamiento{
    id: number;
    padrino?: Padrino;
    suscripcionId: string;
    importe: number;
    fechaInicio: string;
    fechaFin?: string;
    estatus: string;
    fotoAnimal: string;
    animalId: number;
    nombreAnimal: string;
    tiempoPadrino: string;
}