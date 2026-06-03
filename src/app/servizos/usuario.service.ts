import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { UsuarioPerfil } from '../interfaces/usuario';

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
    // devolve unha url válida para mostrar o avatar no html
    // se non hai avatar, devolve baleiro para que se poida mostrar a inicial
    if (!avatar) {
      return '';
    }

    // se xa ven como url completa non se lle engade o storage
    if (avatar.startsWith('http')) {
      return avatar;
    }

    // se ven como ruta gardada no servidor, xúntase coa url pública do storage
    return `${this.storageUrl}/${avatar}`;
  }

  buscarUsuarios(termo: string) {
    // busca perfís de usuario desde o buscador da cabeceira
    // encodeuricomponent evita que fallen buscas con espazos ou símbolos
    return this.http.get<UsuarioPerfil[]>(
      `${this.apiUrl}/usuarios/buscar?termo=${encodeURIComponent(termo)}`
    );
  }

  actualizarPerfil(datos: FormData) {
    // actualiza o perfil privado do usuario logueado
    // úsase formdata porque pode levar texto e tamén un arquivo de imaxe
    return this.http.post<UsuarioPerfil>(
      `${this.apiUrl}/perfil/usuario`,
      datos,
      { headers: this.cabecerasAuth() }
    );
  }

  cambiarRolUsuario(id: number, rol: 'usuario' | 'admin') {
    // permite cambiar o rol dun usuario, normalmente só para administradores
    // non se usa en todos os compoñentes, pero queda preparado para a parte de admin
    return this.http.put<UsuarioPerfil>(
      `${this.apiUrl}/usuarios/${id}/rol`,
      { rol },
      { headers: this.cabecerasAuth() }
    );
  }

  obterPerfil(id: number) {
    // obtén un perfil polo seu id
    // mantense separado por se se quere usar noutro contexto distinto ao público
    return this.http.get<UsuarioPerfil>(`${this.apiUrl}/usuarios/${id}`);
  }

  obterPerfilPublico(id: number) {
    // carga o perfil público dun usuario
    // e o mesmo que obterPerfil pero queda máis claro na compoñente
    return this.http.get<UsuarioPerfil>(`${this.apiUrl}/usuarios/${id}`);
  }



  private cabecerasAuth(): HttpHeaders {
    // bearer indica al backend que o valor enviado é un token de acceso
    // cabeceira común para peticións que precisan token
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }
}