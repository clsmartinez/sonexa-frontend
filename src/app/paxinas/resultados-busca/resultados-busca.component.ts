import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Album, AlbumService, Artista } from '../../servizos/album.service';
import { UsuarioPerfil, UsuarioService } from '../../servizos/usuario.service';

type TipoBusca = 'album' | 'artista' | 'perfil';

@Component({
  selector: 'app-resultados-busca',
  standalone:true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resultados-busca.component.html',
  styleUrl: './resultados-busca.component.css'
})
export class ResultadosBuscaComponent implements OnInit {
  termoBusca = '';
  tipoBusca: TipoBusca = 'album';

  resultadosAlbums: Album[] = [];
  resultadosArtistas: Artista[] = [];
  resultadosUsuarios: UsuarioPerfil[] = [];

  cargando = true;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private albumService: AlbumService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.termoBusca = params.get('termo') || '';
      this.tipoBusca = this.validarTipoBusca(params.get('tipo'));

      this.cargarResultados();
    });
  }

  validarTipoBusca(tipo: string | null): TipoBusca {
    if (tipo === 'artista' || tipo === 'perfil' || tipo === 'album') {
      return tipo;
    }

    return 'album';
  }

  cargarResultados(): void {
    const termo = this.termoBusca.trim();

    this.resultadosAlbums = [];
    this.resultadosArtistas = [];
    this.resultadosUsuarios = [];
    this.mensaxe = '';

    if (termo.length < 2) {
      this.cargando = false;
      this.mensaxe = 'Introduce polo menos dous caracteres para buscar.';
      return;
    }

    this.cargando = true;

    if (this.tipoBusca === 'perfil') {
      this.buscarPerfis(termo);
      return;
    }

    if (this.tipoBusca === 'artista') {
      this.buscarArtistas(termo);
      return;
    }

    this.buscarAlbums(termo);
  }

  buscarAlbums(termo: string): void {
    this.albumService.buscarAlbums(termo, 'album', 24).subscribe({
      next: albums => {
        this.resultadosAlbums = albums;
        this.cargando = false;

        if (albums.length === 0) {
          this.mensaxe = 'Non se atoparon álbums.';
        }
      },
      error: erro => {
        console.error('Erro ao buscar álbums:', erro);
        this.resultadosAlbums = [];
        this.cargando = false;
        this.mensaxe = 'Non se puideron cargar os álbums.';
      }
    });
  }

  buscarArtistas(termo: string): void {
  this.albumService.buscarArtistas(termo, 24).subscribe({
    next: artistas => {
      this.resultadosArtistas = artistas;
      this.cargando = false;

      if (artistas.length === 0) {
        this.mensaxe = 'Non se atoparon artistas.';
      }
    },
    error: erro => {
      console.error('Erro ao buscar artistas:', erro);
      this.resultadosArtistas = [];
      this.cargando = false;
      this.mensaxe = 'Non se puideron cargar os artistas.';
    }
  });
}

  buscarPerfis(termo: string): void {
    this.usuarioService.buscarUsuarios(termo).subscribe({
      next: usuarios => {
        this.resultadosUsuarios = usuarios;
        this.cargando = false;

        if (usuarios.length === 0) {
          this.mensaxe = 'Non se atoparon perfís.';
        }
      },
      error: erro => {
        console.error('Erro ao buscar perfís:', erro);
        this.resultadosUsuarios = [];
        this.cargando = false;
        this.mensaxe = 'Non se puideron cargar os perfís.';
      }
    });
  }

  

  irAoArtista(nomeArtista: string): void {
    this.router.navigate(['/artista', nomeArtista]);
  }

  obterTituloPagina(): string {
    if (this.tipoBusca === 'artista') {
      return `Artistas relacionados con "${this.termoBusca}"`;
    }

    if (this.tipoBusca === 'perfil') {
      return `Perfís relacionados con "${this.termoBusca}"`;
    }

    return `Álbums relacionados con "${this.termoBusca}"`;
  }

  obterSubtituloPagina(): string {
    if (this.tipoBusca === 'artista') {
      return 'Selecciona un artista para ver a súa ficha e os seus álbums destacados.';
    }

    if (this.tipoBusca === 'perfil') {
      return 'Selecciona un perfil para consultar as súas reseñas.';
    }

    return 'Selecciona un álbum para ver a súa ficha completa.';
  }
}