import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { BlogPost, BlogService } from '../../servizos/blog.service';
import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-blog',
  standalone:true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.css'
})
export class BlogComponent implements OnInit {
  posts: BlogPost[] = [];

  mensaxe = '';
  mensaxeExito = '';

  amosarFormulario = false;
  postEditando?: BlogPost;

  titulo = '';
  contido = '';
  album_id = '';
  album_titulo = '';
  album_artista = '';
  imaxe?: File;

  constructor(
    public blogService: BlogService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarPosts();
  }

  cargarPosts(): void {
    this.blogService.obterPosts().subscribe({
      next: posts => this.posts = posts,
      error: () => this.mensaxe = 'Non se puideron cargar as entradas.'
    });
  }

  seleccionarImaxe(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.imaxe = input.files?.[0];
  }

  abrirCrear(): void {
    this.postEditando = undefined;
    this.titulo = '';
    this.contido = '';
    this.album_id = '';
    this.album_titulo = '';
    this.album_artista = '';
    this.imaxe = undefined;
    this.amosarFormulario = !this.amosarFormulario;
  }

  editarPost(post: BlogPost): void {
    this.postEditando = post;
    this.titulo = post.titulo;
    this.contido = post.contido;
    this.album_id = post.album_id || '';
    this.album_titulo = post.album_titulo || '';
    this.album_artista = post.album_artista || '';
    this.amosarFormulario = true;
  }

  gardarPost(): void {
    const formData = new FormData();

    formData.append('titulo', this.titulo);
    formData.append('contido', this.contido);
    formData.append('album_id', this.normalizarAlbumId(this.album_id));
    formData.append('album_titulo', this.album_titulo);
    formData.append('album_artista', this.album_artista);

    if (this.imaxe) {
      formData.append('imaxe', this.imaxe);
    }

    const peticion = this.postEditando
      ? this.blogService.actualizarPost(this.postEditando.id, formData)
      : this.blogService.crearPost(formData);

    peticion.subscribe({
      next: () => {
        this.mensaxe = '';
        this.mensaxeExito = this.postEditando
          ? 'Entrada actualizada correctamente.'
          : 'Entrada creada correctamente.';

        this.amosarFormulario = false;
        this.cargarPosts();
      },
      error: erro => {
        console.error('Erro blog:', erro);
        this.mensaxe = 'Non se puido gardar a entrada. Comproba que es admin.';
        this.mensaxeExito = '';
      }
    });
  }

  eliminarPost(id: number): void {
    this.blogService.eliminarPost(id).subscribe({
      next: () => {
        this.posts = this.posts.filter(post => post.id !== id);
        this.mensaxeExito = 'Entrada eliminada correctamente.';
      },
      error: () => this.mensaxe = 'Non se puido eliminar a entrada.'
    });
  }

  normalizarAlbumId(id: string): string {
  if (!id || !id.trim()) {
    return '';
  }

  let idNormalizado = id.trim();

  // Se por erro pegaches a URL completa, quedámonos só coa parte posterior a /album/
  if (idNormalizado.includes('/album/')) {
    idNormalizado = idNormalizado.split('/album/')[1];
  }

  // Quitamos query params ou fragmentos se existen
  idNormalizado = idNormalizado.split('?')[0].split('#')[0];

  // Decodificamos varias veces ata que deixe de cambiar
  // Ex: Michael%2520Jackson -> Michael%20Jackson -> Michael Jackson
  let anterior = '';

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
}