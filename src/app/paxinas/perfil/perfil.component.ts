import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../servizos/usuario.service';
import { Review, ReviewService } from '../../servizos/review.service';
import { AuthService } from '../../servizos/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterLink,FormsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  reviews: Review[] = [];
  mensaxe = '';
  modoEditar = false;
  novoNomeUsuario = '';
  novaBio = '';
  mensaxeExito = '';

  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private usuarioService: UsuarioService,
    private router: Router
  ) { }

  ngOnInit(): void {
    if (!this.authService.estaLogueado()) {
      this.router.navigate(['/rexistro']);
      return;
    }
    const usuario = this.authService.obterUsuario();

    this.novoNomeUsuario = usuario?.nome_usuario || '';
    this.novaBio = usuario?.bio || '';
    this.cargarMiñasReviews();
  }

  cargarMiñasReviews(): void {
    this.reviewService.obterMiñasReviews().subscribe({
      next: reviews => {
        this.reviews = reviews;
      },
      error: erro => {
        console.error('Erro ao cargar reviews do perfil:', erro);
        this.reviews = [];
        this.mensaxe = 'Non se puideron cargar as túas reseñas.';
      }
    });
  }

  eliminarReview(id?: number): void {
    if (!id) {
      return;
    }

    this.reviewService.eliminarReview(id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
        this.mensaxe = 'Reseña eliminada correctamente.';

        setTimeout(() => {
          this.mensaxe = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
        this.mensaxe = 'Non se puido eliminar a reseña.';
      }
    });
  }

  obterEstrelas(puntuacion: number): string {
    return '★'.repeat(puntuacion) + '☆'.repeat(5 - puntuacion);
  }

  pecharSesion(): void {
    this.authService.pecharSesion();
    this.router.navigate(['/iniciar-sesion']);
  }

  abrirEdicionPerfil(): void {
  const usuario = this.authService.obterUsuario();

  this.novoNomeUsuario = usuario?.nome_usuario || '';
  this.novaBio = usuario?.bio || '';
  this.modoEditar = !this.modoEditar;
}

gardarCambiosPerfil(): void {
  this.usuarioService.actualizarPerfil({
    nome_usuario: this.novoNomeUsuario,
    bio: this.novaBio
  }).subscribe({
    next: usuarioActualizado => {
      localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
      this.modoEditar = false;
      this.mensaxeExito = 'Perfil actualizado correctamente.';

      setTimeout(() => {
        this.mensaxeExito = '';
      }, 2500);
    },
    error: erro => {
      console.error('Erro ao actualizar perfil:', erro);
      this.mensaxe = 'Non se puido actualizar o perfil.';
    }
  });
}
}