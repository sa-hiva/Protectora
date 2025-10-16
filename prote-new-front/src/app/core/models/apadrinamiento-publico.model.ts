import { PadrinoPublico } from "./padrino-publico.model";

export interface ApadrinamientoPublico{
    id: number;
    fechaInicio: string;
    fechaFin?: string;
    estatus: string;
    fotoAnimal: string;
    animalId: number;
    nombreAnimal: string;
    tiempoPadrino: string;
    padrinoPublico: PadrinoPublico;
}