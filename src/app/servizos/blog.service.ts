import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { BlogPost } from '../interfaces/blog-post';

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private apiUrl = environment.apiUrl;
  private storageUrl = environment.storageUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  obterPosts() {
    // colle todas as entradas do blog
    // úsase na páxina do blog e tamén na portada para sacar a última entrada
    return this.http.get<BlogPost[]>(`${this.apiUrl}/blog`);
  }

  obterPost(id: number) {
    // colle unha entrada concreta para mostrar a súa páxina de detalle
    return this.http.get<BlogPost>(`${this.apiUrl}/blog/${id}`);
  }

  obterPostsAlbum(albumId: string) {
    // busca entradas do blog relacionadas cun álbum concreto
    // o id do álbum pode levar caracteres codificados, por iso se prepara antes
    return this.http.get<BlogPost[]>(
      `${this.apiUrl}/albums/${encodeURIComponent(albumId)}/blog`
    );
  }

  crearPost(datos: FormData) {
    // crea unha entrada nova do blog
    // formdata permite enviar título, texto, álbum relacionado e imaxe
    return this.http.post<BlogPost>(`${this.apiUrl}/blog`, datos, {
      headers: this.cabecerasAuth()
    });
  }

  actualizarPost(id: number, datos: FormData) {
    // actualiza unha entrada existente
    // úsase post en vez de put porque co formdata e imaxes adoita ser máis cómodo no backend
    return this.http.post<BlogPost>(`${this.apiUrl}/blog/${id}`, datos, {
      headers: this.cabecerasAuth()
    });
  }

  eliminarPost(id: number) {
    // elimina unha entrada do blog polo seu id
    // a comprobación de permisos queda no backend
    return this.http.delete(`${this.apiUrl}/blog/${id}`, {
      headers: this.cabecerasAuth()
    });
  }

  obterUrlImaxe(ruta?: string): string {
    // devolve unha imaxe por defecto se a entrada non ten imaxe gardada
    if (!ruta) {
      return '/media/blog-defecto.png';
    }

    // se hai ruta, constrúese a url completa do storage de laravel
    return `${this.storageUrl}/${ruta}`;
  }

  private cabecerasAuth(): HttpHeaders {
    // bearer indica al backend que o valor enviado é un token de acceso
    // evita repetir a cabeceira bearer en crear, editar e eliminar
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }
}