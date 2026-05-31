import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { AuthService } from './auth.service';

export interface Review {
  id?: number;
  user_id?: number;
  album_id: string;
  album_titulo: string;
  album_artista: string;
  album_portada?: string;
  titulo?: string;
  contido?: string;
  puntuacion: number;
  user?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'http://192.168.56.103:8000/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  obterReviewsAlbum(albumId: string) {
    const albumIdPreparado = encodeURIComponent(albumId);

    return this.http.get<Review[]>(
      `${this.apiUrl}/albums/${albumIdPreparado}/reviews`
    );
  }

  obterMiñasReviews() {
    return this.http.get<Review[]>(`${this.apiUrl}/miñas-reviews`, {
      headers: this.cabecerasAuth()
    });
  }

  crearReview(review: Review) {
    return this.http.post<Review>(`${this.apiUrl}/reviews`, review, {
      headers: this.cabecerasAuth()
    });
  }

  eliminarReview(id: number) {
    return this.http.delete(`${this.apiUrl}/reviews/${id}`, {
      headers: this.cabecerasAuth()
    });
  }

  private cabecerasAuth(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }
}