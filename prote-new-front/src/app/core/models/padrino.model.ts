import { Apadrinamiento } from "./apadrinamiento.model";
import { Logro } from "./logro.model";

export interface Padrino{
    id: number;
    nombre: string;
    apellidos: string;
    alias: string;
    email: string;
    avatar: string;
    titulo: string;
    apadrinamientos: Apadrinamiento[];
    logros: Logro[];
}