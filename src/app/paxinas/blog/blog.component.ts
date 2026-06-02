import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { BlogService } from '../../servizos/blog.service';
import { AuthService } from '../../servizos/auth.service';
import { BlogPost } from '../../interfaces/blog-post';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.css'
})
export class BlogComponent implements OnInit {
  posts: BlogPost[] = [];
  cargandoBlog = true;
  formularioBlog!: FormGroup;

  mensaxe = '';
  mensaxeExito = '';

  paginaActual = 1;
  postsPorPagina = 5;
  amosarFormulario = false;
  postEditando?: BlogPost;

  imaxe?: File;

  maxTituloBlog = 120;
  maxContidoBlog = 4000;
  maxAlbumTitulo = 255;
  maxAlbumArtista = 255;

  constructor(
    private fb: FormBuilder,
    public blogService: BlogService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    // créase o formulario con límites para evitar enviar datos demasiado longos ao backend
    this.formularioBlog = this.fb.group({
      titulo: ['', [Validators.required, Validators.maxLength(this.maxTituloBlog)]],
      contido: ['', [Validators.required, Validators.maxLength(this.maxContidoBlog)]],
      album_id: [''],
      album_titulo: ['', [Validators.maxLength(this.maxAlbumTitulo)]],
      album_artista: ['', [Validators.maxLength(this.maxAlbumArtista)]]
    });

    this.cargarBlog();
  }

  async cargarBlog(): Promise<void> {
    // carga as entradas e deixa a páxina no principio para que non quede nunha páxina baleira
    this.cargandoBlog = true;
    this.mensaxe = '';

    try {
      this.posts = await firstValueFrom(this.blogService.obterPosts());
      this.paginaActual = 1;
    } catch (erro) {
      console.error('Erro ao cargar o blog:', erro);
      this.posts = [];
      this.mensaxe = 'Non se puideron cargar as entradas do blog.';
    } finally {
      this.cargandoBlog = false;
    }
  }

  seleccionarImaxe(evento: Event): void {
    // garda a primeira imaxe seleccionada para metela logo no formdata
    const input = evento.target as HTMLInputElement;
    this.imaxe = input.files?.[0];
  }

  abrirCrear(): void {
    // abre ou pecha o formulario, deixando todo limpo cando se vai crear unha entrada nova
    this.postEditando = undefined;
    this.imaxe = undefined;
    this.mensaxe = '';
    this.mensaxeExito = '';

    this.formularioBlog.reset({
      titulo: '',
      contido: '',
      album_id: '',
      album_titulo: '',
      album_artista: ''
    });

    this.amosarFormulario = !this.amosarFormulario;
  }

  editarPost(post: BlogPost): void {
    // mete no formulario os datos do post para reutilizar o mesmo formulario de creación
    this.postEditando = post;
    this.imaxe = undefined;
    this.mensaxe = '';
    this.mensaxeExito = '';

    this.formularioBlog.patchValue({
      titulo: post.titulo,
      contido: post.contido,
      album_id: post.album_id || '',
      album_titulo: post.album_titulo || '',
      album_artista: post.album_artista || ''
    });

    this.amosarFormulario = true;
  }

  gardarPost(): void {
    // este método serve tanto para crear como para actualizar, dependendo do que este a facer o usuario
    this.mensaxe = '';
    this.mensaxeExito = '';

    if (!this.authService.eAdmin()) {
      this.mensaxe = 'Non tes permisos para gardar entradas.';
      return;
    }

    if (this.formularioBlog.invalid) {
      this.formularioBlog.markAllAsTouched();
      this.mensaxe = 'Revisa os campos do formulario.';
      return;
    }

    const valores = this.formularioBlog.value;
    const formData = new FormData();

    formData.append('titulo', valores.titulo.trim());
    formData.append('contido', valores.contido.trim());
    formData.append('album_id', this.normalizarAlbumId(valores.album_id || ''));
    formData.append('album_titulo', valores.album_titulo?.trim() || '');
    formData.append('album_artista', valores.album_artista?.trim() || '');

    if (this.imaxe) {
      formData.append('imaxe', this.imaxe);
    }

    const peticion = this.postEditando
      ? this.blogService.actualizarPost(this.postEditando.id, formData)
      : this.blogService.crearPost(formData);

    peticion.subscribe({
      next: () => {
        this.mensaxeExito = this.postEditando
          ? 'Entrada actualizada correctamente.'
          : 'Entrada creada correctamente.';

        this.amosarFormulario = false;
        this.postEditando = undefined;
        this.imaxe = undefined;

        this.formularioBlog.reset({
          titulo: '',
          contido: '',
          album_id: '',
          album_titulo: '',
          album_artista: ''
        });

        this.cargarBlog();

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro blog:', erro);

        if (erro.status === 422) {
          this.mensaxe = 'A entrada non cumpre os límites permitidos.';
        } else if (erro.status === 403) {
          this.mensaxe = 'Non tes permisos para facer esta acción.';
        } else {
          this.mensaxe = 'Non se puido gardar a entrada.';
        }
      }
    });
  }

  eliminarPost(id: number): void {
    // elimina a entrada da api e tamén da lista local para que se vexa o cambio ao momento
    this.blogService.eliminarPost(id).subscribe({
      next: () => {
        this.posts = this.posts.filter(post => post.id !== id);
        this.mensaxeExito = 'Entrada eliminada correctamente.';

        setTimeout(() => {
          this.mensaxeExito = '';
        }, 2500);
      },
      error: erro => {
        console.error('Erro ao eliminar entrada:', erro);
        this.mensaxe = 'Non se puido eliminar a entrada.';
      }
    });
  }

  normalizarAlbumId(id: string): string { //metodo para solucionar problemas de copia e pega ao pegar o id do álbum
    // acepta tanto unha url de álbum como o id directo e intenta deixalo co formato usado na app
    if (!id || !id.trim()) {
      return '';
    }

    let idNormalizado = id.trim();

    if (idNormalizado.includes('/album/')) {
      idNormalizado = idNormalizado.split('/album/')[1];
    }

    idNormalizado = idNormalizado.split('?')[0].split('#')[0];

    let anterior = '';

    // decodifica varias veces por se o id ven copiado dunha url xa codificada
    while (anterior !== idNormalizado) {
      anterior = idNormalizado;

      try {
        idNormalizado = decodeURIComponent(idNormalizado);
      } catch {
        break;
      }
    }

    const partes = idNormalizado.split('---');

    if (partes.length !== 2) {
      return id.trim();
    }

    const artista = partes[0].trim();
    const titulo = partes[1].trim();

    return `${encodeURIComponent(artista)}---${encodeURIComponent(titulo)}`;
  }

  campoBlogInvalido(campo: string): boolean {
    const control = this.formularioBlog.get(campo);
    return !!control && control.invalid && control.touched;
  }

  caracteresBlog(campo: string): number {
    return this.formularioBlog.get(campo)?.value?.length || 0;
  }

  obterPostsPaxinados(): BlogPost[] {
    // colle só os posts que pertencen á páxina actual
    const inicio = (this.paginaActual - 1) * this.postsPorPagina;
    const fin = inicio + this.postsPorPagina;

    return this.posts.slice(inicio, fin);
  }

  obterTotalPaxinas(): number {
    return Math.ceil(this.posts.length / this.postsPorPagina);
  }

  obterPaxinas(): number[] {
    const total = this.obterTotalPaxinas();

    return Array.from({ length: total }, (_, index) => index + 1);
  }

  cambiarPaxina(paxina: number): void {
    this.paginaActual = paxina;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}