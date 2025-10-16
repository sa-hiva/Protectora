import { AnimalCompleto } from "./animal-completo.model";

export interface NewABackend{
    id?: number | null;
    animal?: AnimalCompleto;
    titular: string;
    texto: string;
    fecha: string;
}