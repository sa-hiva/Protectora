export interface FichaAnimal{
    id?: number | null;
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
    fotos: string[];
    fotoPrincipal: string;
}