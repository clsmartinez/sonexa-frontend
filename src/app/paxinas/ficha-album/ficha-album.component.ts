import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BlogPost } from '../../interfaces/blog-post';

import { BlogService } from '../../servizos/blog.service';
import { Album, Cancion } from '../../interfaces/album';
import { AuthService } from '../../servizos/auth.service';
import {ReviewService } from '../../servizos/review.service';
import { AlbumService } from '../../servizos/album.service';
import { Review } from '../../interfaces/review';

@Component({
  selector: 'app-ficha-album',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './ficha-album.component.html',
  styleUrl: './ficha-album.component.css'
})
export class FichaAlbumComponent implements OnInit {
  album?: Album;
  cancions: Cancion[] = [];
  reviews: Review[] = [];
  postsBlogAlbum: BlogPost[] = [];

  cargando = true;
  cargandoFicha = true;

  mensaxe = '';
  mensaxeExito = '';

  puntuacionRapida = 0;
  estrelaHoverRapida = 0;
  estrelaHover = 0;

  amosarFormularioReview = false;

  formularioReview!: FormGroup;

  maxTituloReview = 80;
  maxContidoReview = 800;

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService,
    private reviewService: ReviewService,
    public authService: AuthService,
    private blogService: BlogService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.formularioReview = this.fb.group({
      titulo: ['', [Validators.maxLength(this.maxTituloReview)]],
      contido: ['', [Validators.maxLength(this.maxContidoReview)]],
      puntuacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]]
    });

    this.route.paramMap.subscribe(async params => {
      const id = params.get('id');

      if (!id) {
        this.mensaxe = 'Non se atopou o álbum.';
        this.cargando = false;
        this.cargandoFicha = false;
        return;
      }

      await this.cargarFichaAlbum(id);
    });
  }

  async cargarFichaAlbum(id: string): Promise<void> {
    this.cargandoFicha = true;
    this.cargando = true;
    this.mensaxe = '';
    this.mensaxeExito = '';

    this.album = undefined;
    this.cancions = [];
    this.reviews = [];
    this.postsBlogAlbum = [];

    try {
      const detalle = await firstValueFrom(
        this.albumService.obterAlbumPorId(id)
      );

      this.album = detalle.album;
      this.cancions = detalle.cancions;

      const [reviews, postsBlog] = await Promise.all([
        firstValueFrom(this.reviewService.obterReviewsAlbum(this.album.id)),
        firstValueFrom(this.blogService.obterPostsAlbum(this.album.id))
      ]);

      this.reviews = reviews;
      this.postsBlogAlbum = postsBlog;
    } catch (erro) {
      console.error('Erro ao cargar a ficha do álbum:', erro);
      this.mensaxe = 'Non se puido cargar a ficha do álbum.';
      this.reviews = [];
      this.postsBlogAlbum = [];
    } finally {
      this.cargando = false;
      this.cargandoFicha = false;
    }
  }

  obterNotaMedia(): string {
    if (this.reviews.length === 0) {
      return 'Sen puntuacións';
    }

    const suma = this.reviews.reduce((total, review) => {
      return total + Number(review.puntuacion);
    }, 0);

    const media = suma / this.reviews.length;

    return media.toFixed(1) + ' / 5';
  }

  puntuarRapido(puntuacion: number): void {
    if (!this.authService.estaLogueado()) {
      this.mensaxe = 'Debes iniciar sesión para puntuar.';
      this.mensaxeExito = '';
      return;
    }

    if (!this.album) {
      return;
    }

    this.puntuacionRapida = puntuacion;

    const review: Review = {
      album_id: this.album.id,
      album_titulo: this.album.titulo,
      album_artista: this.album.artista,
      album_portada: this.album.portada,
      titulo: 'Puntuación rápida',
      contido: '',
      puntuacion
    };

    this.reviewService.crearReview(review).subscribe({
      next: async () => {
        this.mensaxe = '';
        this.mensaxeExito = 'Puntuación gardada correctamente.';

        await this.recargarReviewsEPosts();
      },
      error: erro => {
        console.error('Erro ao gardar puntuación:', erro);
        this.mensaxe = 'Non se puido gardar a puntuación.';
        this.mensaxeExito = '';
      }
    });
  }

  async recargarReviewsEPosts(): Promise<void> {
    if (!this.album) {
      return;
    }

    try {
      const [reviews, postsBlog] = await Promise.all([
        firstValueFrom(this.reviewService.obterReviewsAlbum(this.album.id)),
        firstValueFrom(this.blogService.obterPostsAlbum(this.album.id))
      ]);

      this.reviews = reviews;
      this.postsBlogAlbum = postsBlog;
    } catch (erro) {
      console.error('Erro ao recargar reviews e posts:', erro);
    }
  }

  cargarReviews(): void {
    if (!this.album) {
      return;
    }

    this.reviewService.obterReviewsAlbum(this.album.id).subscribe({
      next: reviews => {
        this.reviews = reviews;
      },
      error: erro => {
        console.error('Erro ao cargar reviews:', erro);
        this.reviews = [];
      }
    });
  }

  cargarPostsBlogAlbum(): void {
    if (!this.album) {
      return;
    }

    this.blogService.obterPostsAlbum(this.album.id).subscribe({
      next: posts => {
        this.postsBlogAlbum = posts;
      },
      error: erro => {
        console.error('Erro ao cargar posts do álbum:', erro);
        this.postsBlogAlbum = [];
      }
    });
  }

  abrirFormularioReview(): void {
    if (!this.authService.estaLogueado()) {
      this.mensaxe = 'Debes iniciar sesión para escribir unha reseña.';
      this.mensaxeExito = '';
      return;
    }

    this.mensaxe = '';
    this.mensaxeExito = '';
    this.amosarFormularioReview = !this.amosarFormularioReview;
  }

  seleccionarPuntuacion(puntuacion: number): void {
    this.formularioReview.patchValue({
      puntuacion
    });
  }

  gardarReview(): void {
    if (!this.authService.estaLogueado()) {
      this.mensaxe = 'Debes iniciar sesión para escribir unha reseña.';
      this.mensaxeExito = '';
      return;
    }

    if (!this.album) {
      return;
    }

    if (this.formularioReview.invalid) {
      this.formularioReview.markAllAsTouched();
      this.mensaxe = 'Revisa a reseña. Hai campos con demasiados caracteres.';
      this.mensaxeExito = '';
      return;
    }

    const valores = this.formularioReview.value;

    const review: Review = {
      album_id: this.album.id,
      album_titulo: this.album.titulo,
      album_artista: this.album.artista,
      album_portada: this.album.portada,
      titulo: valores.titulo?.trim() || 'Review sen título',
      contido: valores.contido?.trim() || '',
      puntuacion: valores.puntuacion
    };

    this.reviewService.crearReview(review).subscribe({
      next: async () => {
        this.mensaxeExito = 'Reseña gardada correctamente.';
        this.mensaxe = '';
        this.amosarFormularioReview = false;

        this.formularioReview.reset({
          titulo: '',
          contido: '',
          puntuacion: 5
        });

        await this.recargarReviewsEPosts();
      },
      error: erro => {
        console.error('Erro ao gardar review:', erro);

        if (erro.status === 422) {
          this.mensaxe = 'A reseña non cumpre os límites permitidos.';
        } else {
          this.mensaxe = 'Non se puido gardar a reseña.';
        }

        this.mensaxeExito = '';
      }
    });
  }

  reviewsVisibles(): Review[] {
    return this.reviews.slice(0, 3);
  }

  obterEstrelas(puntuacion: number): string {
    const valor = Number(puntuacion) || 0;
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  podeEliminarReview(review: Review): boolean {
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

    if (!confirm('Seguro que queres eliminar esta reseña?')) {
      return;
    }

    this.reviewService.eliminarReview(id).subscribe({
      next: async () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
        this.mensaxeExito = 'Reseña eliminada correctamente.';
        this.mensaxe = '';

        await this.recargarReviewsEPosts();
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
        this.mensaxe = 'Non se puido eliminar a reseña.';
        this.mensaxeExito = '';
      }
    });
  }

  campoReviewInvalido(campo: string): boolean {
    const control = this.formularioReview.get(campo);
    return !!control && control.invalid && control.touched;
  }

  caracteresTitulo(): number {
    return this.formularioReview.get('titulo')?.value?.length || 0;
  }

  caracteresContido(): number {
    return this.formularioReview.get('contido')?.value?.length || 0;
  }

  obterBuscaTexto(): string {
    if (!this.album) {
      return '';
    }

    return `${this.album.artista} ${this.album.titulo}`;
  }

  obterLigazonYoutube(): string {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(this.obterBuscaTexto())}`;
  }

  obterLigazonSpotify(): string {
    return `https://open.spotify.com/search/${encodeURIComponent(this.obterBuscaTexto())}`;
  }

  obterLigazonAppleMusic(): string {
    return `https://music.apple.com/search?term=${encodeURIComponent(this.obterBuscaTexto())}`;
  }
}