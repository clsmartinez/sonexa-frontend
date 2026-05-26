import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
  private apiUrl = 'http://192.168.56.103:8000/api';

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

  gardarSesion(resposta: any): void {
    localStorage.setItem('token', resposta.token);
    localStorage.setItem('usuario', JSON.stringify(resposta.user));
  }

  obterToken(): string | null {
    return localStorage.getItem('token');
  }

  obterUsuario(): Usuario | null {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  }

  estaLogueado(): boolean {
    return !!this.obterToken();
  }

  pecharSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  eAdmin(): boolean {
  return this.obterUsuario()?.rol === 'admin';
}
}