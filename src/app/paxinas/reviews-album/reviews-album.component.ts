import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Album, AlbumService } from '../../servizos/album.service';
import { Review, ReviewService } from '../../servizos/review.service';

@Component({
  selector: 'app-reviews-album',
  standalone:true,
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
    private reviewService: ReviewService
  ) {}

  ngOnInit(): void {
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

  obterEstrelas(puntuacion: number): string {
    const valor = Number(puntuacion) || 0;
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }
}