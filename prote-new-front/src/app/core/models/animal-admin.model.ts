import { Apadrinamiento } from "./apadrinamiento.model";
import { Foto } from "./foto.model";
import { New } from "./new.model";

export interface AnimalAdmin{
id: number;
nombre: string;
especie: string;
raza: string;
size: string;
descripcion: string;
sexo: string;
esterilizado: boolean;
fechaNacimiento: string;
fechaEntrada: string;
actividad: string;
necesitaPadrinos: boolean;
necesitaFamilia: boolean;
necesidadesEspeciales:boolean;
necesidadesEspecialesTexto?: string;
licencia:boolean;
fotoPrincipal: Foto;
fotos: Foto[];
apadrinamientos: Apadrinamiento[];
news: New[];
edad: string;
rangoEdad: string;
necesidades: string[];
otros: string[];
fechaAdopcion?: string;
}