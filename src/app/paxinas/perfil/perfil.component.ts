import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ReviewService } from '../../servizos/review.service';
import { AuthService } from '../../servizos/auth.service';
import { UsuarioService } from '../../servizos/usuario.service';
import { Review } from '../../interfaces/review';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  reviews: Review[] = [];

  mensaxe = '';
  mensaxeExito = '';

  modoEditar = false;
  perfilPublico?: any;
  ePerfilPublico = false;
  novoNomeUsuario = '';
  novaBio = '';
  novoAvatar?: File;
  previsualizacionAvatar = '';
  cargandoPerfil = true;


  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private usuarioService: UsuarioService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
  this.route.paramMap.subscribe(async params => {
    const idPerfil = params.get('id');

    this.cargandoPerfil = true;

    if (idPerfil) {
      this.ePerfilPublico = true;
      await this.cargarPerfilPublico(Number(idPerfil));
      return;
    }

    this.ePerfilPublico = false;

    if (!this.authService.estaLogueado()) {
      this.router.navigate(['/rexistro']);
      return;
    }

    await this.cargarPerfilPrivado();
  });
}


async cargarPerfilPrivado(): Promise<void> {
  this.cargandoPerfil = true;
  this.mensaxe = '';

  try {
    const usuario = this.authService.obterUsuario();

    this.novoNomeUsuario = usuario?.nome_usuario || '';
    this.novaBio = usuario?.bio || '';

    this.reviews = await firstValueFrom(
      this.reviewService.obterMiñasReviews()
    );
  } catch (erro) {
    console.error('Erro ao cargar o perfil:', erro);
    this.reviews = [];
    this.mensaxe = 'Non se puido cargar o perfil.';
  } finally {
    this.cargandoPerfil = false;
  }
}
  abrirEdicionPerfil(): void {
    const usuario = this.authService.obterUsuario();

    this.novoNomeUsuario = usuario?.nome_usuario || '';
    this.novaBio = usuario?.bio || '';
    this.novoAvatar = undefined;
    this.previsualizacionAvatar = '';

    this.modoEditar = !this.modoEditar;
    this.mensaxe = '';
    this.mensaxeExito = '';
  }

  seleccionarAvatar(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];

    if (!arquivo) {
      return;
    }

    this.novoAvatar = arquivo;

    const lector = new FileReader();

    lector.onload = () => {
      this.previsualizacionAvatar = lector.result as string;
    };

    lector.readAsDataURL(arquivo);
  }

  gardarCambiosPerfil(): void {
    this.mensaxe = '';
    this.mensaxeExito = '';

    if (!this.novoNomeUsuario.trim()) {
      this.mensaxe = 'O nome de usuario non pode quedar baleiro.';
      return;
    }

    const formData = new FormData();

    formData.append('nome_usuario', this.novoNomeUsuario.trim());
    formData.append('bio', this.novaBio || '');

    if (this.novoAvatar) {
      formData.append('avatar', this.novoAvatar);
    }

    this.usuarioService.actualizarPerfil(formData).subscribe({
      next: usuarioActualizado => {
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

        this.modoEditar = false;
        this.novoAvatar = undefined;
        this.previsualizacionAvatar = '';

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

  eliminarReview(id?: number): void {
    if (!id) {
      return;
    }

    this.reviewService.eliminarReview(id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
        this.mensaxeExito = 'Reseña eliminada correctamente.';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
        this.mensaxe = 'Non se puido eliminar a reseña.';
      }
    });
  }

  pecharSesion(): void {
    this.authService.pecharSesion();
    this.router.navigate(['/iniciar-sesion']);
  }

  obterEstrelas(puntuacion: number): string {
    return '★'.repeat(puntuacion) + '☆'.repeat(5 - puntuacion);
  }

  obterNomePerfil(): string {
    const usuario = this.ePerfilPublico
      ? this.perfilPublico
      : this.authService.obterUsuario();

    return usuario?.nome_usuario || usuario?.name || 'Perfil';
  }

  obterInicialPerfil(): string {
    return this.obterNomePerfil().charAt(0).toUpperCase();
  }

  obterAvatarPerfil(): string {
    const usuario = this.ePerfilPublico
      ? this.perfilPublico
      : this.authService.obterUsuario();

    return this.usuarioService.obterUrlAvatar(usuario?.avatar);
  }

  tenAvatar(): boolean {
    return !!this.obterAvatarPerfil();
  }

  async cargarPerfilPublico(id: number): Promise<void> {
  this.cargandoPerfil = true;
  this.mensaxe = '';

  try {
    const usuario = await firstValueFrom(
      this.usuarioService.obterPerfilPublico(id)
    );

    this.perfilPublico = usuario;
    this.reviews = usuario.reviews || [];
  } catch (erro) {
    console.error('Erro ao cargar perfil público:', erro);
    this.mensaxe = 'Non se puido cargar o perfil.';
    this.reviews = [];
  } finally {
    this.cargandoPerfil = false;
  }
}
}