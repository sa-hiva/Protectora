import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UserValido } from '../models/user-valid';
import { TokenResponse } from '../models/token-response.model';
import {jwtDecode,  JwtPayload } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly api = '/api';

  constructor(private readonly http: HttpClient) { }
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.rol ?? null;  // ⚠️ ME TENGO QUE ASEGURAR DE QUE EL CLAIM SE LLAMA EXACTAMENTE 'rol'
    } catch (error) {
      // Manejo adecuado: re-lanzar la excepción para que se gestione en un nivel superior
      console.error('Error al decodificar el token:', error);
      throw error;
    }
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      const decoded = jwtDecode<JwtPayload>(token);
      if (!decoded.exp) return true;

      const now = Math.floor(Date.now() / 1000); // en segundos
      return decoded.exp < now;
    } catch (error) {
      console.warn('Token inválido o malformado', error);
      return true;
    }
  }


  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  validarAdminPorJWT(): Observable<UserValido> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get<UserValido>(`${this.api}/admin/auth/validarAdminDesdeJWT`, { headers });
  }

  loginAdmin(email: string, password: string): Observable<TokenResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, password };
    return this.http.post<TokenResponse>(`${this.api}/public/auth/login`, body, { headers });
  }
}
