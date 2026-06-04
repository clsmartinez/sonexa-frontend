import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { ReviewService } from '../../servizos/review.service';
import { AuthService } from '../../servizos/auth.service';
import { UsuarioService } from '../../servizos/usuario.service';

import { Review } from '../../interfaces/review';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  reviews: Review[] = [];

  mensaxe = '';
  mensaxeExito = '';

  cargandoPerfil = true;
  modoEditar = false;

  perfilPublico?: any;
  ePerfilPublico = false;

  formularioPerfil!: FormGroup;
  novoAvatar?: File;

  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private usuarioService: UsuarioService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    // formulario usado só cando o usuario edita o seu propio perfil
    this.formularioPerfil = this.fb.group({
      nome_usuario: ['', [Validators.required, Validators.maxLength(255)]],
      bio: ['', [Validators.maxLength(500)]]
    });

    this.route.paramMap.subscribe(async params => {
      let idPerfil = params.get('id');

      this.cargandoPerfil = true;
      this.mensaxe = '';
      this.mensaxeExito = '';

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
    // carga os datos do usuario logueado e as súas propias reseñas
    this.cargandoPerfil = true;
    this.mensaxe = '';

    try {
      let usuario = this.authService.obterUsuario();

      this.formularioPerfil.patchValue({
        nome_usuario: usuario?.nome_usuario || '',
        bio: usuario?.bio || ''
      });

      this.reviews = await firstValueFrom(
        this.reviewService.obterMiñasReviews()
      );
    } catch (erro) {
      console.error('Erro ao cargar perfil:', erro);
      this.reviews = [];
      this.mensaxe = 'Non se puido cargar o perfil.';
    } finally {
      this.cargandoPerfil = false;
    }
  }

  async cargarPerfilPublico(id: number): Promise<void> {
    // carga un perfil alleo usando o id que ven na ruta
    this.cargandoPerfil = true;
    this.mensaxe = '';

    try {
      let usuario = await firstValueFrom(
        this.usuarioService.obterPerfilPublico(id)
      );

      this.perfilPublico = usuario;
      this.reviews = usuario.reviews || [];
    } catch (erro) {
      console.error('Erro ao cargar perfil público:', erro);
      this.perfilPublico = undefined;
      this.reviews = [];
      this.mensaxe = 'Non se puido cargar o perfil.';
    } finally {
      this.cargandoPerfil = false;
    }
  }

  abrirEdicionPerfil(): void {
    if (this.ePerfilPublico) {
      return;
    }

    let usuario = this.authService.obterUsuario();

    this.formularioPerfil.patchValue({
      nome_usuario: usuario?.nome_usuario || '',
      bio: usuario?.bio || ''
    });

    this.novoAvatar = undefined;

    this.modoEditar = !this.modoEditar;
    this.mensaxe = '';
    this.mensaxeExito = '';
  }

  seleccionarAvatar(evento: Event): void {
    // só se garda o arquivo, a subida real faise ao gardar o formulario
    let input = evento.target as HTMLInputElement;
    let arquivo = input.files?.[0];

    if (!arquivo) {
      return;
    }

    this.novoAvatar = arquivo;
  }

  gardarCambiosPerfil(): void {
    this.mensaxe = '';
    this.mensaxeExito = '';

    if (this.formularioPerfil.invalid) {
      this.formularioPerfil.markAllAsTouched();
      this.mensaxe = 'Revisa os datos do perfil.';
      return;
    }

    let valores = this.formularioPerfil.value;
    let formData = new FormData();

    formData.append('nome_usuario', valores.nome_usuario.trim());
    formData.append('bio', valores.bio || '');

    if (this.novoAvatar) {
      formData.append('avatar', this.novoAvatar);
    }

    this.usuarioService.actualizarPerfil(formData).subscribe({
      next: usuarioActualizado => {
        // actualízase tamén o usuario gardado en local para que a cabeceira e o perfil cambien ao momento
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

        this.modoEditar = false;
        this.novoAvatar = undefined;
        this.mensaxeExito = 'Perfil actualizado correctamente.';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao actualizar perfil:', erro);

        if (erro.status === 422) {
          this.mensaxe = 'Os datos do perfil non son válidos.';
        } else {
          this.mensaxe = 'Non se puido actualizar o perfil.';
        }

        this.mensaxeExito = '';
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

  obterEstrelas(puntuacion: number): string {
    let valor = Number(puntuacion) || 0;
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  obterNomePerfil(): string {
    let usuario = this.ePerfilPublico
      ? this.perfilPublico
      : this.authService.obterUsuario();

    return usuario?.nome_usuario || usuario?.name || 'Perfil';
  }

  obterInicialPerfil(): string {
    return this.obterNomePerfil().charAt(0).toUpperCase();
  }

  obterAvatarPerfil(): string {
    let usuario = this.ePerfilPublico
      ? this.perfilPublico
      : this.authService.obterUsuario();

    return this.usuarioService.obterUrlAvatar(usuario?.avatar);
  }

  tenAvatar(): boolean {
    return !!this.obterAvatarPerfil();
  }

  obterRolPerfil(): string {
  const usuario = this.ePerfilPublico
    ? this.perfilPublico
    : this.authService.obterUsuario();

  return usuario?.rol || 'usuario';
}

obterBioPerfil(): string {
  const usuario = this.ePerfilPublico
    ? this.perfilPublico
    : this.authService.obterUsuario();

  return usuario?.bio || '';
}

podeCambiarRolPerfil(): boolean {
  const usuarioLogueado = this.authService.obterUsuario();

  if (!this.ePerfilPublico || !this.perfilPublico || !usuarioLogueado) {
    return false;
  }

  return (
    this.authService.eAdmin() &&
    this.perfilPublico.id !== usuarioLogueado.id
  );
}

cambiarRolPerfil(): void {
  if (!this.perfilPublico) {
    return;
  }

  const novoRol = this.perfilPublico.rol === 'admin'
    ? 'usuario'
    : 'admin';

  this.usuarioService.cambiarRolUsuario(this.perfilPublico.id, novoRol).subscribe({
    next: usuarioActualizado => {
      this.perfilPublico = usuarioActualizado;
      this.mensaxe = '';
      this.mensaxeExito = novoRol === 'admin'
        ? 'Usuario convertido en administrador.'
        : 'Permisos de administrador retirados.';

      setTimeout(() => {
        this.mensaxeExito = '';
      }, 2500);
    },
    error: erro => {
      console.error('Erro ao cambiar rol:', erro);

      if (erro.status === 403) {
        this.mensaxe = 'Non tes permisos para cambiar o rol deste usuario.';
      } else {
        this.mensaxe = 'Non se puido cambiar o rol do usuario.';
      }

      this.mensaxeExito = '';
    }
  });
}
}