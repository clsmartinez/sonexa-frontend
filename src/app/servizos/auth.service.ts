import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../environments/environment';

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
    // manda ao backend os datos para crear unha conta nova
    // o backend devolve o usuario e o token se todo foi ben
    return this.http.post(`${this.apiUrl}/rexistro`, datos);
  }

  login(datos: { email: string; password: string }) {
    // inicia sesión cun correo e contrasinal
    // o compoñente decide despois se gardar a sesión en localstorage ou sessionstorage
    return this.http.post(`${this.apiUrl}/login`, datos);
  }

  gardarSesion(resposta: any, lembrarSesion: boolean = false): void {
    // se lembrar sesión está marcado, a sesión queda gardada aínda que se peche o navegador
    // se non está marcado, só dura mentres a pestana ou sesión siga aberta
    const storage = lembrarSesion ? localStorage : sessionStorage;

    storage.setItem('token', resposta.token);
    storage.setItem('usuario', JSON.stringify(resposta.user));

    // limpase o outro storage para non deixar tokens duplicados en dous sitios
    const outroStorage = lembrarSesion ? sessionStorage : localStorage;
    outroStorage.removeItem('token');
    outroStorage.removeItem('usuario');
  }

  obterToken(): string | null {
    // busca primeiro no localstorage e despois no sessionstorage
    // así funciona tanto con lembrar sesión como sen el
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  }

  obterUsuario(): any | null {
    // recupera o usuario gardado en texto e convérteo de novo a obxecto
    const usuario =
      localStorage.getItem('usuario') ||
      sessionStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
  }

  estaLogueado(): boolean {
    // se hai token, consideramos que hai unha sesión activa
    return !!this.obterToken();
  }

  pecharSesion(): void {
    // borra a sesión dos dous sitios para asegurarse de que non queda nada gardado
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
  }

  eAdmin(): boolean {
    // comproba o rol do usuario gardado para mostrar opcións de administración
    return this.obterUsuario()?.rol === 'admin';
  }
}