import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { Solicitud } from '../models/solicitud.model';
import { ReferenciaAdopcion } from '../models/referencia-adopcion.model';
import { Archivo } from '../models/archivo.model';

@Injectable({
  providedIn: 'root'
})
export class AdopcionService {
  private readonly api = '/api'; // Ruta base configurada en proxy.conf.json
  constructor(private readonly http: HttpClient) { }

  solicitudes: Solicitud[] = [];

  enviarSolicitud(solicitud: Solicitud): Observable<Solicitud> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<Solicitud>(`${this.api}/public/adopcion/solicitar`, solicitud, { headers });
  }

  getSolicitudes(): Observable<Solicitud[]> {
    if (this.solicitudes.length > 0) {
      return of(this.solicitudes);
    } else {
      return this.descargarSolicitudes();
    }
  }

  descargarSolicitudes(): Observable<Solicitud[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<Solicitud[]>(`${this.api}/admin/adopcion/obtenerSolicitudes`, { headers }).pipe(
      tap((data) => {
        this.solicitudes = data;
      })
    );
  }

  actualizarSolicitud(solicitud: Solicitud, accion: string): Observable<Solicitud> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<Solicitud>(`${this.api}/admin/adopcion/actualizarSolicitud/${accion}`, solicitud, { headers }).pipe(
      tap(() => this.descargarSolicitudes().subscribe())
    );
  }
  obtenerReferenciaArchivo(email: string, animalId: number): Observable<ReferenciaAdopcion> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<ReferenciaAdopcion>(`${this.api}/admin/adopcion/obtenerReferenciaArchivo`, { headers,
      params: {
        email,
        animalId: animalId.toString()
      }
    });
  }

  obtenerArchivoAdoptados(): Observable<Archivo[]>{
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<Archivo[]>(`${this.api}/admin/adopcion/obtenerAdopcionesPasadas`, { headers });
  }

}
