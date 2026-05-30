import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';

import { Album, AlbumService, TipoBusca } from '../../servizos/album.service';
import { UsuarioPerfil, UsuarioService } from '../../servizos/usuario.service';

@Component({
  selector: 'app-cabeceira',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cabeceira.component.html',
  styleUrl: './cabeceira.component.css'
})
export class CabeceiraComponent implements OnInit {
  termoBusca = '';
  tipoBusca: TipoBusca = 'album';

  resultadosRapidos: Album[] = [];
  resultadosPerfis: UsuarioPerfil[] = [];

  buscando = false;
  amosarResultados = false;

  private buscaSubject = new Subject<string>();

  constructor(
    private router: Router,
    private albumService: AlbumService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    this.buscaSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap(termo => {
          const termoLimpo = termo.trim();

          this.resultadosRapidos = [];
          this.resultadosPerfis = [];

          if (termoLimpo.length < 2) {
            this.buscando = false;
            return of([]);
          }

          this.buscando = true;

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
          this.amosarResultados = this.termoBusca.trim().length >= 2;
        },
        error: erro => {
          console.error('Erro na busca:', erro);
          this.resultadosRapidos = [];
          this.resultadosPerfis = [];
          this.buscando = false;
        }
      });
  }

  escribirBusca(): void {
    const termo = this.termoBusca.trim();

    this.amosarResultados = termo.length >= 2;

    if (termo.length < 2) {
      this.resultadosRapidos = [];
      this.resultadosPerfis = [];
      this.buscando = false;
      return;
    }

    this.buscaSubject.next(this.termoBusca);
  }

  cambiarTipoBusca(): void {
    this.resultadosRapidos = [];
    this.resultadosPerfis = [];

    if (this.termoBusca.trim().length >= 2) {
      this.escribirBusca();
    }
  }

  buscarConEnter(): void {
    const termo = this.termoBusca.trim();

    if (termo.length < 2) {
      return;
    }

    this.amosarResultados = false;

    this.router.navigate(['/buscar'], {
      queryParams: {
        termo,
        tipo: this.tipoBusca
      }
    });
  }

  irAoAlbum(id: string): void {
    this.amosarResultados = false;
    this.termoBusca = '';
    this.resultadosRapidos = [];
    this.resultadosPerfis = [];

    this.router.navigate(['/album', id]);
  }

  irAoPerfil(id: number): void {
    this.amosarResultados = false;
    this.termoBusca = '';
    this.resultadosRapidos = [];
    this.resultadosPerfis = [];

    this.router.navigate(['/perfil', id]);
  }

  pecharBusca(): void {
    this.termoBusca = '';
    this.resultadosRapidos = [];
    this.resultadosPerfis = [];
    this.amosarResultados = false;
    this.buscando = false;
  }

  ocultarConRetraso(): void {
    setTimeout(() => {
      this.amosarResultados = false;
    }, 180);
  }

  obterAvatarUsuario(avatar?: string): string {
    return this.usuarioService.obterUrlAvatar(avatar);
  }

  tenAvatarUsuario(avatar?: string): boolean {
    return this.obterAvatarUsuario(avatar).length > 0;
  }

  obterInicialUsuario(usuario: UsuarioPerfil): string {
    const nome = usuario.nome_usuario || usuario.name || 'U';
    return nome.charAt(0).toUpperCase();
  }
}