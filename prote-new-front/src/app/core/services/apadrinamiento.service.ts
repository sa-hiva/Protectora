import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Padrino } from '../models/padrino.model';
import { ApadrinamientoRequest } from '../models/apadrinamiento-request.model';
import { AliasEmailCheck } from '../models/alias-email-check.model';
import { Apadrinamiento } from '../models/apadrinamiento.model';
import { Logro } from '../models/logro.model';
import { PerfilPadrinoRequest } from '../models/perfil-padrino-request.model';
import { SuscripcionResponse } from '../models/suscripcion-response.model';
import { ApadrinamientoPublico } from '../models/apadrinamiento-publico.model';
import { EventoPago } from '../models/evento-pago.model';
import { TokenResponse } from '../models/token-response.model';
import { UserValido } from '../models/user-valid';
import { PadrinoTokenResponse } from '../models/padrino-token-response.model';
import { ExistePadrino } from '../models/existe-padrino.model';

@Injectable({
  providedIn: 'root'
})
export class ApadrinamientoService {
  private readonly api = '/api';

  constructor(private readonly http: HttpClient) { }

  crearSuscripcion(request: ApadrinamientoRequest): Observable<SuscripcionResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<SuscripcionResponse>(`${this.api}/public/apadrinamiento/crearSuscripcion`, request, { headers });
  }

  modificarSuscripcion(suscripcionId: string, request: ApadrinamientoRequest): Observable<SuscripcionResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<SuscripcionResponse>(`${this.api}/padrino/modificarSuscripcion/${suscripcionId}`, request, { headers });
  }

  comprobarPadrinoExistente(email: string): Observable<ExistePadrino> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email };
    return this.http.post<ExistePadrino>(`${this.api}/public/apadrinamiento/comprobarPadrinoExistente`, body, { headers });
  }
  enviarCodigoDeAcceso(email: string): Observable<Padrino> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email };
    return this.http.post<Padrino>(`${this.api}/public/apadrinamiento/generarCodigoPadrino`, body, { headers });
  }

  comprobarCodigoDeAcceso(codigo: string, email: string): Observable<TokenResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, codigo };
    return this.http.post<TokenResponse>(`${this.api}/public/apadrinamiento/validarCodigoPadrino`, body, { headers });
  }

  validarEmailYAlias(email: string, alias: string): Observable<AliasEmailCheck> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, alias };
    return this.http.post<AliasEmailCheck>(`${this.api}/public/apadrinamiento/validarEmailYAlias`, body, { headers });
  }

  obtenerPadrinoPorEmail(email: string): Observable<Padrino> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<Padrino>(`${this.api}/padrino/obtenerPadrino/${email}`, { headers });
  }

  obtenerPadrinoPorJWT(): Observable<Padrino> {
    return this.http.get<Padrino>(`${this.api}/padrino/obtenerPadrinoPorJWT`);
  }

  obtenerApadrinamientos(padrinoId: number): Observable<Apadrinamiento[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<Apadrinamiento[]>(`${this.api}/padrino/obtenerApadrinamientos/${padrinoId}`, { headers });
  }

  modificarApadrinamiento(suscripcionId: string, request: ApadrinamientoRequest): Observable<Apadrinamiento> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<Apadrinamiento>(`${this.api}/padrino/modificar/${suscripcionId}`, request, { headers });
  }

  obtenerLogros(padrinoId: number): Observable<Logro[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<Logro[]>(`${this.api}/padrino/obtenerLogros/${padrinoId}`, { headers });
  }

  obtenerApadrinamientosYLogros(padrinoId: number): Observable<{ apadrinamientos: Apadrinamiento[], logros: Logro[] }> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<{ apadrinamientos: Apadrinamiento[], logros: Logro[] }>(`${this.api}/padrino/obtenerApadrinamientosYLogros/${padrinoId}`, { headers });
  }
  obtenerApadrinamientosYLogrosPublicos(padrinoId: number): Observable<{ apadrinamientosPublicos: ApadrinamientoPublico[], logros: Logro[] }> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<{ apadrinamientosPublicos: ApadrinamientoPublico[], logros: Logro[] }>(`${this.api}/public/apadrinamiento/obtenerApadrinamientosYLogrosPublicos/${padrinoId}`, { headers });
  }

  modificarPerfilPadrino(padrinoId: number, request: PerfilPadrinoRequest): Observable<PadrinoTokenResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<PadrinoTokenResponse>(`${this.api}/padrino/modificarPerfilPadrino/${padrinoId}`, request, { headers });
  }

  modificarPerfilPadrinoAdmin(padrinoId: number, request: PerfilPadrinoRequest): Observable<Padrino> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<Padrino>(`${this.api}/admin/apadrinamiento/modificarPerfilPadrinoAdmin/${padrinoId}`, request, { headers });
  }

  cancelarApadrinamiento(padrinoId: number, suscripcionId: string): Observable<Apadrinamiento[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.delete<Apadrinamiento[]>(`${this.api}/padrino/cancelarApadrinamiento/${padrinoId}/${suscripcionId}`, { headers })
  }

  loginPadrino(email: string): Observable<Padrino> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email };
    return this.http.post<Padrino>(`${this.api}/public/apadrinamiento/loginPadrino`, body, { headers });
  }

  marcarlogroComoVisto(logroId: number): Observable<Logro[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<Logro[]>(`${this.api}/padrino/marcarLogroComoVisto/${logroId}`, { headers });
  }

  enviarEmailApadrinamiento(suscripcionId: string, accion: string): Observable<void> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<void>(`${this.api}/padrino/enviarEmailApadrinamiento/${suscripcionId}/${accion}`, { headers });
  }

  obtenerPadrinos(): Observable<Padrino[]> {
    return this.http.get<Padrino[]>(`${this.api}/admin/apadrinamiento/obtenerPadrinos`);
  }


  obtenerStatsApadrinamiento(): Observable<{ totalPadrinos: number, totalDinero: number }> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<{ totalPadrinos: number, totalDinero: number }>(`${this.api}/admin/apadrinamiento/obtenerStatsApadrinamientos`, { headers });
  }

  obtenerHistorialPagosApadrinamiento(suscripcionId: string): Observable<EventoPago[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<EventoPago[]>(`${this.api}/admin/apadrinamiento/obtenerHistorialPagosApadrinamiento/${suscripcionId}`, { headers });
  }

  obtenerHistorialPagosDePadrino(email: string): Observable<EventoPago[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<EventoPago[]>(`${this.api}/admin/apadrinamiento/obtenerHistorialPagosDePadrino/${email}`, { headers });
  }

  confirmarPagoExitoso(suscripcionId: string): Observable<TokenResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<TokenResponse>(`${this.api}/public/apadrinamiento/confirmarPagoExitoso/${suscripcionId}`, { headers });
  }

  validarPadrinoPorJwt(alias: string): Observable<UserValido> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { alias };
    return this.http.post<UserValido>(`${this.api}/padrino/verificarPadrinoJWT`, body, { headers });
  }

  eliminarPadrino(padrinoId: number): Observable<void> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.delete<void>(`${this.api}/padrino/eliminarPadrino/${padrinoId}`, { headers });
  }
}
