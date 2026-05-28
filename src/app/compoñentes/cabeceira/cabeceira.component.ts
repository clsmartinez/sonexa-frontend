import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Album, AlbumService } from '../../servizos/album.service';
import { AuthService } from '../../servizos/auth.service';
import { UsuarioPerfil, UsuarioService } from '../../servizos/usuario.service';

type TipoBusca = 'album' | 'artista' | 'perfil';

@Component({
  selector: 'app-cabeceira',
  standalone:true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './cabeceira.component.html',
  styleUrl: './cabeceira.component.css'
})
export class CabeceiraComponent {
  termoBusca = '';
  tipoBusca: TipoBusca = 'album';

  resultadosAlbums: Album[] = [];
  resultadosArtistas: Album[] = [];
  resultadosUsuarios: UsuarioPerfil[] = [];

  amosarResultados = false;
  buscando = false;

  constructor(
    public authService: AuthService,
    private albumService: AlbumService,
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  buscar(): void {
    const termo = this.termoBusca.trim();

    this.resultadosAlbums = [];
    this.resultadosArtistas = [];
    this.resultadosUsuarios = [];
    this.amosarResultados = false;

    if (termo.length < 2) {
      this.buscando = false;
      return;
    }

    this.buscando = true;

    if (this.tipoBusca === 'perfil') {
      this.usuarioService.buscarUsuarios(termo).subscribe({
        next: usuarios => {
          this.resultadosUsuarios = usuarios.slice(0, 5);
          this.amosarResultados = true;
          this.buscando = false;
        },
        error: erro => {
          console.error('Erro ao buscar usuarios:', erro);
          this.resultadosUsuarios = [];
          this.amosarResultados = true;
          this.buscando = false;
        }
      });

      return;
    }

    if (this.tipoBusca === 'artista') {
      this.albumService.buscarAlbums(termo, 'artista', 6).subscribe({
        next: albums => {
          this.resultadosArtistas = this.filtrarArtistasRepetidos(albums);
          this.amosarResultados = true;
          this.buscando = false;
        },
        error: erro => {
          console.error('Erro ao buscar artistas:', erro);
          this.resultadosArtistas = [];
          this.amosarResultados = true;
          this.buscando = false;
        }
      });

      return;
    }

    this.albumService.buscarAlbums(termo, 'album', 6).subscribe({
      next: albums => {
        this.resultadosAlbums = albums;
        this.amosarResultados = true;
        this.buscando = false;
      },
      error: erro => {
        console.error('Erro ao buscar álbums:', erro);
        this.resultadosAlbums = [];
        this.amosarResultados = true;
        this.buscando = false;
      }
    });
  }

  filtrarArtistasRepetidos(albums: Album[]): Album[] {
    const artistasVistos = new Set<string>();

    return albums.filter(album => {
      const artistaNormalizado = album.artista.trim().toLowerCase();

      if (!artistaNormalizado || artistasVistos.has(artistaNormalizado)) {
        return false;
      }

      artistasVistos.add(artistaNormalizado);
      return true;
    });
  }

  irAoAlbum(album: Album): void {
    this.router.navigate(['/album', album.id]);
    this.limparBusca();
  }

  irAoArtista(nomeArtista: string): void {
    this.router.navigate(['/artista', nomeArtista]);
    this.limparBusca();
  }

  irAoPerfil(id: number): void {
    this.router.navigate(['/perfil', id]);
    this.limparBusca();
  }

  irAResultados(): void {
    const termo = this.termoBusca.trim();

    if (termo.length < 2) {
      return;
    }

    this.router.navigate(['/buscar'], {
      queryParams: {
        termo,
        tipo: this.tipoBusca
      }
    });

    this.limparBusca();
  }

  limparBusca(): void {
    this.termoBusca = '';
    this.resultadosAlbums = [];
    this.resultadosArtistas = [];
    this.resultadosUsuarios = [];
    this.amosarResultados = false;
    this.buscando = false;
  }

  obterUsuarioActual(): any {
    return this.authService.obterUsuario();
  }

  obterLigazonPerfil(): string {
    return this.authService.estaLogueado() ? '/perfil' : '/iniciar-sesion';
  }

  estaAutentificado():boolean{
    if(this.authService.estaLogueado()){
      return true;
    }else{
      return false;
    }
  }
}