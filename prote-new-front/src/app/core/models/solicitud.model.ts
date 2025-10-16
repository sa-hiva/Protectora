export interface Solicitud{
    id?: number,
    numeroSolicitud?: string,
    nombre: string,
    apellidos: string,
    email: string,
    telefono: string,
    direccion: string,
    codigoPostal: string,
    localidad: string,
    provincia: string,
    vivienda: string,
    propietario: string,
    habitantes: number,
    dependiente: boolean,
    alergias: boolean,
    lifeStyle: string,
    vacaciones: boolean,
    vacacionesTexto: string,
    horasSolo: number,
    destinatario: string,
    animalesAntes:boolean,
    animalesAhora: boolean,
    experiencia: string,
    motivo: string,
    comentarios: string
    idAnimal:number;
    nombreAnimal: string;
    fotoAnimal:string;
    estadoSolicitud?: string;
    fechaSolicitud?: string;
    entrevista?: boolean;
    visita?: boolean;
    contrato?: boolean;
    comentariosAdmin?: string;
}