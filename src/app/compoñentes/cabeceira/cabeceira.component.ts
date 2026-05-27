import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { UsuarioService, UsuarioPerfil } from '../../servizos/usuario.service';
import { Album, AlbumService, TipoBusca } from '../../servizos/album.service';
import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-cabeceira',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './cabeceira.component.html',
  styleUrl: './cabeceira.component.css'
})
export class CabeceiraComponent {
  termoBusca = '';
  tipoBusca: TipoBusca = 'album';

  resultadosRapidos: Album[] = [];
  resultadosPerfis: UsuarioPerfil[] = [];
  amosarResultados = false;
  buscando = false;

  private buscaSubject = new Subject<string>();

  constructor(
    private router: Router,
    private albumService: AlbumService,
    private AuthService: AuthService,
    private usuarioService: UsuarioService
  ) {
    this.buscaSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap(termo => {
          const termoLimpo = termo.trim();

          if (termoLimpo.length < 2) {
            this.resultadosRapidos = [];
            this.amosarResultados = false;
            return of([]);
          }

          this.buscando = true;
          this.amosarResultados = true;

          if (this.tipoBusca === 'perfil') {
            return this.usuarioService.buscarUsuarios(termoLimpo);
          }

          return this.albumService.buscarAlbums(termoLimpo, this.tipoBusca, 6);
        })
      )
      .subscribe({
        next: resultados => {
          if (this.tipoBusca === 'perfil') {
            this.resultadosPerfis = resultados as UsuarioPerfil[];
            this.resultadosRapidos = [];
          } else {
            this.resultadosRapidos = resultados as Album[];
            this.resultadosPerfis = [];
          }

          this.buscando = false;
        },
        error: () => {
          this.resultadosRapidos = [];
          this.buscando = false;
        }
      });
  }

  escribirBusca(): void {
    this.buscaSubject.next(this.termoBusca);
  }

  cambiarTipoBusca(): void {
    if (this.termoBusca.trim().length >= 2) {
      this.escribirBusca();
    }
  }

  buscarConEnter(): void {
    const termoLimpo = this.termoBusca.trim();

    if (termoLimpo.length > 0) {
      this.amosarResultados = false;

      this.router.navigate(['/buscar'], {
        queryParams: {
          termo: termoLimpo,
          tipo: this.tipoBusca
        }
      });
    }
  }

  irAoAlbum(id: string): void {
    this.amosarResultados = false;
    this.termoBusca = '';
    this.resultadosRapidos = [];

    this.router.navigate(['/album', id]);
  }

  pecharBusca(): void {
    this.amosarResultados = false;
    this.termoBusca = '';
    this.resultadosRapidos = [];
  }

  ocultarConRetraso(): void {
    setTimeout(() => {
      this.amosarResultados = false;
    }, 250);
  }

  irAoPerfil(id: number): void {
    this.amosarResultados = false;
    this.termoBusca = '';
    this.resultadosPerfis = [];
    this.router.navigate(['/perfil', id]);
  }

  estaAutentificado(): boolean {
    if (this.AuthService.estaLogueado()) {
      return true;
    } else {
      return false;
    }
  }
}