import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
export interface Usuario {
  id: number;
  name: string;
  nome_usuario: string;
  email: string;
  rol: 'usuario' | 'admin';
  bio?: string;
  avatar?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  rexistro(datos: {
    name: string;
    nome_usuario: string;
    email: string;
    password: string;
  }) {
    return this.http.post(`${this.apiUrl}/rexistro`, datos);
  }

  login(datos: { email: string; password: string }) {
    return this.http.post(`${this.apiUrl}/login`, datos);
  }

  gardarSesion(resposta: any, lembrarSesion: boolean = false): void {
    const storage = lembrarSesion ? localStorage : sessionStorage;

    storage.setItem('token', resposta.token);
    storage.setItem('usuario', JSON.stringify(resposta.user));

    const outroStorage = lembrarSesion ? sessionStorage : localStorage;
    outroStorage.removeItem('token');
    outroStorage.removeItem('usuario');
  }

  obterToken(): string | null {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  }

  obterUsuario(): any | null {
    const usuario =
      localStorage.getItem('usuario') ||
      sessionStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
  }

  estaLogueado(): boolean {
    return !!this.obterToken();
  }

  pecharSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
  }

  eAdmin(): boolean {
    return this.obterUsuario()?.rol === 'admin';
  }
}