import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import { Review } from '../interfaces/review';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  obterReviewsAlbum(albumId: string) {
    // prepara o id do álbum para poder mandalo na url sen problemas
    // isto é necesario porque o id leva artista e título, e pode conter espazos ou caracteres raros
    let albumIdPreparado = encodeURIComponent(albumId);

    return this.http.get<Review[]>(
      `${this.apiUrl}/albums/${albumIdPreparado}/reviews`
    );
  }

  obterMiñasReviews() {
    // colle só as reseñas do usuario que está logueado
    // por iso leva cabeceira co token
    return this.http.get<Review[]>(`${this.apiUrl}/miñas-reviews`, {
      headers: this.cabecerasAuth()
    });
  }

  crearReview(review: Review) {
    // crea unha reseña nova ou actualiza a do usuario se o backend o controla así
    // mándanse os datos do álbum xunto coa puntuación para gardar toda a referencia
    return this.http.post<Review>(`${this.apiUrl}/reviews`, review, {
      headers: this.cabecerasAuth()
    });
  }

  eliminarReview(id: number) {
    // elimina unha reseña concreta polo seu id
    // o backend comproba se o usuario ten permiso para facelo
    return this.http.delete(`${this.apiUrl}/reviews/${id}`, {
      headers: this.cabecerasAuth()
    });
  }

  private cabecerasAuth(): HttpHeaders {
    // bearer indica al backend que o valor enviado é un token de acceso
    // método privado para non repetir a cabeceira de autorización en cada petición
    // se non hai token, o backend simplemente rexeitará a petición protexida
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.obterToken()}`
    });
  }
}