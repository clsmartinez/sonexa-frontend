import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Album } from '../../interfaces/album';
import { BlogService } from '../../servizos/blog.service';
import { AlbumService } from '../../servizos/album.service';
import { BlogPost } from '../../interfaces/blog-post';

@Component({
  selector: 'app-inicio',
  imports: [CommonModule, RouterLink],
  standalone: true,
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent implements OnInit {
  albumsPopulares: Album[] = [];
  ultimoPost?: BlogPost;

  cargandoAlbums = true;
  cargandoBlog = true;

  mensaxeAlbums = '';
  mensaxeBlog = '';

  constructor(
    private albumService: AlbumService,
    public blogService: BlogService
  ) { }

  ngOnInit(): void {
    // ao entrar na páxina principal cargamos blog e álbums antes de mostrar o contido
    this.cargarAlbumsPopulares();
    this.cargarUltimaEntradaBlog();
  }

  cargarAlbumsPopulares(): void {
    // colle poucos álbums para que a portada non quede demasiado cargada
    this.albumService.obterAlbumsPopulares(4).subscribe({
      next: albums => {
        this.albumsPopulares = albums;
        this.cargandoAlbums = false;
      },
      error: erro => {
        console.error('Erro ao cargar álbums populares:', erro);
        this.mensaxeAlbums = 'Non se puideron cargar os álbums populares.';
        this.cargandoAlbums = false;
      }
    });
  }

  cargarUltimaEntradaBlog(): void {
    // usa a primeira entrada que devolve o servizo como entrada destacada
    this.blogService.obterPosts().subscribe({
      next: posts => {
        this.ultimoPost = posts.length > 0 ? posts[0] : undefined;
        this.cargandoBlog = false;
      },
      error: erro => {
        console.error('Erro ao cargar a última entrada:', erro);
        this.mensaxeBlog = 'Non se puido cargar a última entrada do blog.';
        this.cargandoBlog = false;
      }
    });
  }

  inicioCargando(): boolean {
    // ata que non rematen as dúas peticións non se mostra o contido da portada
    return this.cargandoAlbums || this.cargandoBlog;
  }
}