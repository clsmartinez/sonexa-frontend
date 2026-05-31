import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { AuthService } from './auth.service';

export interface UsuarioPerfil {
  id: number;
  name: string;
  nome_usuario: string;
  avatar?: string;
  bio?: string;
  rol: 'usuario' | 'admin';
  reviews?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private apiUrl = 'http://192.168.56.103:8000/api';

  private storageUrl = 'http://192.168.56.103:8000/storage';



  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  obterUrlAvatar(avatar?: string): string {
    if (!avatar) {
      return '';
    }

    if (avatar.startsWith('http')) {
      return avatar;
    }

    return `${this.storageUrl}/${avatar}`;
  }
  buscarUsuarios(termo: string) {
    return this.http.get<UsuarioPerfil[]>(
      `${this.apiUrl}/usuarios/buscar?termo=${encodeURIComponent(termo)}`
    );
  }

  actualizarPerfil(datos: FormData) {
    return this.http.post<UsuarioPerfil>(
      `${this.apiUrl}/perfil/usuario`,
      datos,
      { headers: this.cabecerasAuth() }
    );
  }

  private cabecerasAuth(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }

  cambiarRolUsuario(id: number, rol: 'usuario' | 'admin') {
    return this.http.put<UsuarioPerfil>(
      `${this.apiUrl}/usuarios/${id}/rol`,
      { rol },
      { headers: this.cabecerasAuth() }
    );
  }

  obterPerfil(id: number) {
    return this.http.get<UsuarioPerfil>(`${this.apiUrl}/usuarios/${id}`);
  }

  obterPerfilPublico(id: number) {
    return this.http.get<UsuarioPerfil>(`${this.apiUrl}/usuarios/${id}`);
  }
}