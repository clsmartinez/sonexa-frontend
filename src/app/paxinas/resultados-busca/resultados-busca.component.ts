import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UsuarioPerfil } from '../../interfaces/usuario';

import {
  Album,
  ArtistaResultado,
  TipoBusca
} from '../../interfaces/album';

import {
  UsuarioService
} from '../../servizos/usuario.service';
import { AlbumService } from '../../servizos/album.service';

@Component({
  selector: 'app-resultados-busca',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resultados-busca.component.html',
  styleUrl: './resultados-busca.component.css'
})
export class ResultadosBuscaComponent implements OnInit {
  termo = '';
  tipoBusca: TipoBusca = 'album';

  albums: Album[] = [];
  artistas: ArtistaResultado[] = [];
  perfis: UsuarioPerfil[] = [];

  cargando = true;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService,
    private usuarioService: UsuarioService
  ) { }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.termo = params.get('termo') || '';
      this.tipoBusca = (params.get('tipo') as TipoBusca) || 'album';

      this.cargarResultados();
    });
  }

  cargarResultados(): void {
    //segun tipo de busca
    this.cargando = true;
    this.mensaxe = '';

    this.albums = [];
    this.artistas = [];
    this.perfis = [];

    if (this.termo.trim().length < 2) {
      this.mensaxe = 'Introduce polo menos dous caracteres para buscar.';
      this.cargando = false;
      return;
    }

    if (this.tipoBusca === 'perfil') {
      this.usuarioService.buscarUsuarios(this.termo).subscribe({
        next: perfis => {
          this.perfis = perfis;
          this.cargando = false;
        },
        error: erro => {
          console.error('Erro ao buscar perfís:', erro);
          this.mensaxe = 'Non se puideron cargar os perfís.';
          this.cargando = false;
        }
      });

      return;
    }

    if (this.tipoBusca === 'artista') {
      this.albumService.buscarArtistas(this.termo, 16).subscribe({
        next: artistas => {
          this.artistas = artistas;
          this.cargando = false;
        },
        error: erro => {
          console.error('Erro ao buscar artistas:', erro);
          this.mensaxe = 'Non se puideron cargar os artistas.';
          this.cargando = false;
        }
      });

      return;
    }

    this.albumService.buscarAlbums(this.termo, 'album', 16).subscribe({
      next: albums => {
        this.albums = albums;
        this.cargando = false;
      },
      error: erro => {
        console.error('Erro ao buscar álbums:', erro);
        this.mensaxe = 'Non se puideron cargar os álbums.';
        this.cargando = false;
      }
    });
  }

  obterTitulo(): string {
    if (this.tipoBusca === 'perfil') {
      return `Perfís relacionados con "${this.termo}"`;
    }

    if (this.tipoBusca === 'artista') {
      return `Artistas relacionados con "${this.termo}"`;
    }

    return `Álbums relacionados con "${this.termo}"`;
  }

  obterTextoIntro(): string {
    if (this.tipoBusca === 'perfil') {
      return 'Selecciona un perfil para consultar a súa actividade en Sonexa.';
    }

    if (this.tipoBusca === 'artista') {
      return 'Selecciona un artista para ver o seu álbum destacado.';
    }

    return 'Selecciona un álbum para ver a súa ficha e as súas reseñas.';
  }

  haiResultados(): boolean {
    return (
      this.albums.length > 0 ||
      this.artistas.length > 0 ||
      this.perfis.length > 0
    );
  }

  cargarImaxePorDefecto(evento: Event) {
    let imaxe = evento.target as HTMLImageElement;
    imaxe.src = '/media/album-defecto.png';
  }
}