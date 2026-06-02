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
  previsualizacionAvatar = '';

  avatarFallido = false;

  constructor(
    private reviewService: ReviewService,
    public authService: AuthService,
    private usuarioService: UsuarioService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.formularioPerfil = this.fb.group({
      nome_usuario: ['', [Validators.required, Validators.maxLength(255)]],
      bio: ['', [Validators.maxLength(500)]]
    });

    this.route.paramMap.subscribe(async params => {
      const idPerfil = params.get('id');

      this.cargandoPerfil = true;
      this.mensaxe = '';
      this.mensaxeExito = '';
      this.avatarFallido = false;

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
    this.avatarFallido = false;

    try {
      const usuario = this.authService.obterUsuario();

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
    this.cargandoPerfil = true;
    this.mensaxe = '';
    this.avatarFallido = false;

    try {
      const usuario = await firstValueFrom(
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

    const usuario = this.authService.obterUsuario();

    this.formularioPerfil.patchValue({
      nome_usuario: usuario?.nome_usuario || '',
      bio: usuario?.bio || ''
    });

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

    if (this.formularioPerfil.invalid) {
      this.formularioPerfil.markAllAsTouched();
      this.mensaxe = 'Revisa os datos do perfil.';
      return;
    }

    const valores = this.formularioPerfil.value;

    const formData = new FormData();
    formData.append('nome_usuario', valores.nome_usuario.trim());
    formData.append('bio', valores.bio || '');

    if (this.novoAvatar) {
      formData.append('avatar', this.novoAvatar);
    }

    this.usuarioService.actualizarPerfil(formData).subscribe({
      next: usuarioActualizado => {
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

        this.modoEditar = false;
        this.novoAvatar = undefined;
        this.previsualizacionAvatar = '';
        this.avatarFallido = false;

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
    const valor = Number(puntuacion) || 0;
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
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
    return !!this.obterAvatarPerfil() && !this.avatarFallido;
  }

  marcarAvatarFallido(): void {
    this.avatarFallido = true;
  }

  campoPerfilInvalido(campo: string): boolean {
    const control = this.formularioPerfil.get(campo);
    return !!control && control.invalid && control.touched;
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