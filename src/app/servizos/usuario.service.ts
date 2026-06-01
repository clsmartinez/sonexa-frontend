import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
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
  private apiUrl = environment.apiUrl;

  private storageUrl = environment.storageUrl;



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