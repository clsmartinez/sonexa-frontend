import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { AuthService } from './auth.service';

export interface BlogPost {
  id: number;
  user_id: number;
  titulo: string;
  contido: string;
  imaxe?: string;
  album_id?: string;
  album_titulo?: string;
  album_artista?: string;
  created_at: string;
  user?: any;
}

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private apiUrl = 'http://192.168.56.103:8000/api';
  private storageUrl = 'http://192.168.56.103:8000/storage';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  obterPosts() {
    return this.http.get<BlogPost[]>(`${this.apiUrl}/blog`);
  }

  obterPost(id: number) {
    return this.http.get<BlogPost>(`${this.apiUrl}/blog/${id}`);
  }

  obterPostsAlbum(albumId: string) {
    return this.http.get<BlogPost[]>(
      `${this.apiUrl}/albums/${encodeURIComponent(albumId)}/blog`
    );
  }

  crearPost(datos: FormData) {
    return this.http.post<BlogPost>(`${this.apiUrl}/blog`, datos, {
      headers: this.cabecerasAuth()
    });
  }

  actualizarPost(id: number, datos: FormData) {
    return this.http.post<BlogPost>(`${this.apiUrl}/blog/${id}`, datos, {
      headers: this.cabecerasAuth()
    });
  }

  eliminarPost(id: number) {
    return this.http.delete(`${this.apiUrl}/blog/${id}`, {
      headers: this.cabecerasAuth()
    });
  }

  obterUrlImaxe(ruta?: string): string {
    if (!ruta) {
      return '/media/imgs/blog-defecto.jpg';
    }

    return `${this.storageUrl}/${ruta}`;
  }

  private cabecerasAuth(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }
}