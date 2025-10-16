
export interface EventoPago {
    id: number;
    fechaEvento: string;
    importe: number;
    suscripcionId?: string;
    estadoPago: string;
    padrinoId?: number;
    email: string;
    causa?: string;
}