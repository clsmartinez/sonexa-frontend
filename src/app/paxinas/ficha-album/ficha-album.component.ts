import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogPost, BlogService } from '../../servizos/blog.service';
import { Album, Cancion, AlbumService } from '../../servizos/album.service';
import { AuthService } from '../../servizos/auth.service';
import { Review, ReviewService } from '../../servizos/review.service';

@Component({
  selector: 'app-ficha-album',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule, RouterLink],
  templateUrl: './ficha-album.component.html',
  styleUrl: './ficha-album.component.css'
})
export class FichaAlbumComponent implements OnInit {
  album?: Album;
  cancions: Cancion[] = [];
  reviews: Review[] = [];
  postsBlogAlbum: BlogPost[] = [];

  cargando = true;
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

  this.route.paramMap.subscribe(params => {
    const id = params.get('id');

    if (!id) {
      this.mensaxe = 'Non se atopou o álbum.';
      this.cargando = false;
      return;
    }

    this.cargarAlbum(id);
  });
}

  cargarAlbum(id: string): void {
    this.cargando = true;
    this.mensaxe = '';
    this.mensaxeExito = '';
    this.album = undefined;
    this.cancions = [];
    this.reviews = [];
    this.postsBlogAlbum = [];
    this.puntuacionRapida = 0;
    this.estrelaHoverRapida = 0;
    this.estrelaHover = 0;
    this.amosarFormularioReview = false;

if (this.formularioReview) {
  this.formularioReview.reset({
    titulo: '',
    contido: '',
    puntuacion: 5
  });
}

    this.albumService.obterAlbumPorId(id).subscribe({
      next: detalle => {
        this.album = detalle.album;
        this.cancions = detalle.cancions;
        this.cargando = false;

        this.cargarReviews();
        this.cargarPostsBlogAlbum();
      },
      error: erro => {
        console.error('Erro ao cargar álbum:', erro);
        this.mensaxe = 'Houbo un erro ao cargar a ficha do álbum.';
        this.cargando = false;
      }
    });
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
      next: () => {
        this.mensaxe = '';
        this.mensaxeExito = 'Puntuación gardada correctamente.';
        this.cargarReviews();
        this.cargarPostsBlogAlbum();
      },
      error: erro => {
        console.error('Erro ao gardar puntuación:', erro);
        this.mensaxe = 'Non se puido gardar a puntuación.';
        this.mensaxeExito = '';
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
      },
      error: erro => {
        console.error('Erro ao cargar reviews:', erro);
        this.reviews = [];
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

  const review = {
    album_id: this.album.id,
    album_titulo: this.album.titulo,
    album_artista: this.album.artista,
    album_portada: this.album.portada,
    titulo: valores.titulo?.trim() || 'Review sen título',
    contido: valores.contido?.trim() || '',
    puntuacion: valores.puntuacion
  };

  this.reviewService.crearReview(review).subscribe({
    next: () => {
      this.mensaxeExito = 'Reseña gardada correctamente.';
      this.mensaxe = '';
      this.amosarFormularioReview = false;

      this.formularioReview.reset({
        titulo: '',
        contido: '',
        puntuacion: 5
      });

      this.cargarReviews();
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

  formatarData(data: string): string {
    if (!data || data === 'Non dispoñible') {
      return 'Non dispoñible';
    }

    const dataConvertida = new Date(data);

    if (isNaN(dataConvertida.getTime())) {
      return data;
    }

    return dataConvertida.getFullYear().toString();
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
      next: () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
        this.mensaxeExito = 'Reseña eliminada correctamente.';
        this.mensaxe = '';
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
        this.mensaxe = 'Non se puido eliminar a reseña.';
        this.mensaxeExito = '';
      }
    });
  }

 cargarPostsBlogAlbum(): void {
  if (!this.album) {
    return;
  }

  this.blogService.obterPostsAlbum(this.album.id).subscribe({
    next: posts => {
      console.log('Posts relacionados co álbum:', posts);
      this.postsBlogAlbum = posts;
    },
    error: erro => {
      console.error('Erro ao cargar posts do álbum:', erro);
      this.postsBlogAlbum = [];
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