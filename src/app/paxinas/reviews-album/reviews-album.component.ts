import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Review } from '../../interfaces/review';
import { Album } from '../../interfaces/album';
import { ReviewService } from '../../servizos/review.service';
import { AuthService } from '../../servizos/auth.service';
import { AlbumService } from '../../servizos/album.service';

@Component({
  selector: 'app-reviews-album',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './reviews-album.component.html',
  styleUrl: './reviews-album.component.css'
})
export class ReviewsAlbumComponent implements OnInit {
  album?: Album;
  reviews: Review[] = [];

  cargando = true;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService,
    private reviewService: ReviewService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    // colle o id do álbum desde a ruta para cargar primeiro a ficha
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.mensaxe = 'Non se atopou o álbum.';
      this.cargando = false;
      return;
    }

    this.albumService.obterAlbumPorId(id).subscribe({
      next: detalle => {
        this.album = detalle.album;
        this.cargarReviews();
      },
      error: () => {
        this.mensaxe = 'Non se puido cargar o álbum.';
        this.cargando = false;
      }
    });
  }

  cargarReviews(): void {
    // as reseñas cárganse despois do álbum porque se usa o id normalizado do propio álbum
    if (!this.album) {
      return;
    }

    this.reviewService.obterReviewsAlbum(this.album.id).subscribe({
      next: reviews => {
        this.reviews = reviews;
        this.cargando = false;
      },
      error: () => {
        this.reviews = [];
        this.cargando = false;
      }
    });
  }
// recolle as estrelas e as repite para o factor visual
  obterEstrelas(puntuacion: number): string {
    const valor = Number(puntuacion) || 0;
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  podeEliminarReview(review: Review): boolean {
    // pode borrar a reseña o seu autor ou un usuario administrador
    const usuario = this.authService.obterUsuario();

    if (!usuario) {
      return false;
    }

    return (
      review.user_id === usuario.id ||
      review.user?.id === usuario.id ||
      this.authService.eAdmin()
    );
  }

  eliminarReview(id?: number): void {
    if (!id) {
      return;
    }

    this.reviewService.eliminarReview(id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
      }
    });
  }
}