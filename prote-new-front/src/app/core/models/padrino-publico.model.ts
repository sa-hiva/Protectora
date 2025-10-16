import { Logro } from "./logro.model";

export interface PadrinoPublico {
    id: number;
    alias: string;
    avatar: string;
    titulo: string;
    logros: Logro[]
}