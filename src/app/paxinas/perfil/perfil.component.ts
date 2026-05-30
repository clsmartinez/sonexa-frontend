import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Review, ReviewService } from '../../servizos/review.service';
import { AuthService } from '../../servizos/auth.service';
import { UsuarioPerfil, UsuarioService } from '../../servizos/usuario.service';

@Component({
  selector: 'app-perfil',
  standalone:true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  usuarioPerfil?: UsuarioPerfil;
  reviews: Review[] = [];

  formularioPerfil!: FormGroup;

  mensaxe = '';
  mensaxeExito = '';

  modoEditar = false;
  ePerfilPropio = true;

  maxNomeUsuario = 40;
  maxBio = 500;

  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private usuarioService: UsuarioService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idPerfil = params.get('id');

      if (idPerfil) {
        this.ePerfilPropio = false;
        this.modoEditar = false;
        this.cargarPerfilPublico(Number(idPerfil));
        return;
      }

      if (!this.authService.estaLogueado()) {
        this.router.navigate(['/rexistro']);
        return;
      }

      this.ePerfilPropio = true;

      const usuario = this.authService.obterUsuario();

      this.usuarioPerfil = usuario as UsuarioPerfil;

      this.formularioPerfil = this.fb.group({
        nome_usuario: [
          usuario?.nome_usuario || '',
          [Validators.required, Validators.maxLength(this.maxNomeUsuario)]
        ],
        bio: [
          usuario?.bio || '',
          [Validators.maxLength(this.maxBio)]
        ]
      });

      this.cargarMiñasReviews();
    });
  }

  cargarPerfilPublico(id: number): void {
    this.usuarioService.obterPerfil(id).subscribe({
      next: usuario => {
        this.usuarioPerfil = usuario;
        this.reviews = usuario.reviews || [];
        this.mensaxe = '';
      },
      error: erro => {
        console.error('Erro ao cargar perfil:', erro);
        this.usuarioPerfil = undefined;
        this.reviews = [];
        this.mensaxe = 'Non se puido cargar este perfil.';
      }
    });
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
        this.mensaxeExito = '';
      }
    });
  }

  abrirEdicionPerfil(): void {
    if (!this.ePerfilPropio) {
      return;
    }

    const usuario = this.authService.obterUsuario();

    this.formularioPerfil.patchValue({
      nome_usuario: usuario?.nome_usuario || '',
      bio: usuario?.bio || ''
    });

    this.mensaxe = '';
    this.mensaxeExito = '';
    this.modoEditar = !this.modoEditar;
  }

  gardarCambiosPerfil(): void {
    this.mensaxe = '';
    this.mensaxeExito = '';

    if (!this.ePerfilPropio) {
      return;
    }

    if (this.formularioPerfil.invalid) {
      this.formularioPerfil.markAllAsTouched();
      this.mensaxe = 'Revisa os campos do perfil.';
      return;
    }

    const valores = this.formularioPerfil.value;

    this.usuarioService.actualizarPerfil({
      nome_usuario: valores.nome_usuario.trim(),
      bio: valores.bio?.trim() || ''
    }).subscribe({
      next: usuarioActualizado => {
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

        this.usuarioPerfil = usuarioActualizado;
        this.modoEditar = false;
        this.mensaxeExito = 'Perfil actualizado correctamente.';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao actualizar perfil:', erro);

        if (erro.status === 422) {
          this.mensaxe = 'O perfil non cumpre os límites permitidos.';
        } else {
          this.mensaxe = 'Non se puido actualizar o perfil.';
        }

        this.mensaxeExito = '';
      }
    });
  }

  eliminarReview(id?: number): void {
    if (!id || !this.ePerfilPropio) {
      return;
    }

    this.reviewService.eliminarReview(id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(review => review.id !== id);
        this.mensaxeExito = 'Reseña eliminada correctamente.';
        this.mensaxe = '';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao eliminar review:', erro);
        this.mensaxe = 'Non se puido eliminar a reseña.';
        this.mensaxeExito = '';
      }
    });
  }

  pecharSesion(): void {
    this.authService.pecharSesion();
    this.router.navigate(['/iniciar-sesion']);
  }

  podeCambiarRol(): boolean {
    const usuarioActual = this.authService.obterUsuario();

    if (!usuarioActual || !this.usuarioPerfil) {
      return false;
    }

    return (
      usuarioActual.rol === 'admin' &&
      usuarioActual.id !== this.usuarioPerfil.id
    );
  }

  alternarRolUsuario(): void {
    if (!this.usuarioPerfil) {
      return;
    }

    const novoRol = this.usuarioPerfil.rol === 'admin' ? 'usuario' : 'admin';

    this.usuarioService.cambiarRolUsuario(this.usuarioPerfil.id, novoRol).subscribe({
      next: usuarioActualizado => {
        this.usuarioPerfil = usuarioActualizado;

        this.mensaxeExito = novoRol === 'admin'
          ? 'Usuario convertido en administrador.'
          : 'Permisos de administrador retirados.';

        this.mensaxe = '';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao cambiar rol:', erro);

        if (erro.status === 403) {
          this.mensaxe = 'Non tes permisos para cambiar este rol.';
        } else {
          this.mensaxe = 'Non se puido cambiar o rol do usuario.';
        }

        this.mensaxeExito = '';
      }
    });
  }

  campoPerfilInvalido(campo: string): boolean {
    const control = this.formularioPerfil?.get(campo);
    return !!control && control.invalid && control.touched;
  }

  caracteresPerfil(campo: string): number {
    return this.formularioPerfil?.get(campo)?.value?.length || 0;
  }

  obterEstrelas(puntuacion: number): string {
    return '★'.repeat(puntuacion) + '☆'.repeat(5 - puntuacion);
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
}