import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';

import { UsuarioPerfil } from '../../interfaces/usuario';
import { Album, ArtistaResultado, TipoBusca } from '../../interfaces/album';

import { UsuarioService } from '../../servizos/usuario.service';
import { AuthService } from '../../servizos/auth.service';
import { AlbumService } from '../../servizos/album.service';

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
  resultadosArtistas: ArtistaResultado[] = [];
  resultadosPerfis: UsuarioPerfil[] = [];

  buscando = false;
  amosarResultados = false;

  private buscaSubject = new Subject<string>();

  constructor(
    private router: Router,
    private albumService: AlbumService,
    private usuarioService: UsuarioService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // controla a busca rápida cun pequeno retraso para non chamar ao servidor en cada tecla
    this.buscaSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        switchMap(termo => {
          let termoLimpo = termo.trim();

          this.limparResultados();

          if (termoLimpo.length < 2) {
            this.buscando = false;
            return of([]);
          }

          this.buscando = true;

          if (this.tipoBusca === 'perfil') {
            return this.usuarioService.buscarUsuarios(termoLimpo);
          }

          if (this.tipoBusca === 'artista') {
            return this.albumService.buscarArtistas(termoLimpo, 6);
          }

          return this.albumService.buscarAlbums(termoLimpo, 'album', 6);
        })
      )
      .subscribe({ //recolle resultados segun tipo
        next: resultados => {
          if (this.tipoBusca === 'perfil') {
            this.resultadosPerfis = resultados as UsuarioPerfil[];
          } else if (this.tipoBusca === 'artista') {
            this.resultadosArtistas = resultados as ArtistaResultado[];
          } else {
            this.resultadosRapidos = resultados as Album[];
          }

          this.buscando = false;
          this.amosarResultados = this.termoBusca.trim().length >= 2;
        },
        error: erro => {
          console.error('Erro na busca:', erro);
          this.limparResultados();
          this.buscando = false;
        }
      });
  }

  escribirBusca(): void {
    let termo = this.termoBusca.trim();

    this.amosarResultados = termo.length >= 2;

    if (termo.length < 2) {
      this.limparResultados();
      this.buscando = false;
      return;
    }

    this.buscaSubject.next(this.termoBusca);
  }

  cambiarTipoBusca(): void {
    this.limparResultados();

    if (this.termoBusca.trim().length >= 2) {
      this.escribirBusca();
    }
  }

  buscarConEnter(): void {
    let termo = this.termoBusca.trim();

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
    this.pecharBusca();
    this.router.navigate(['/album', id]);
  }

  irAoArtista(nome: string): void {
    this.pecharBusca();
    this.router.navigate(['/artista', nome]);
  }

  irAoPerfil(id: number): void {
    this.pecharBusca();
    this.router.navigate(['/perfil', id]);
  }

  pecharBusca(): void {
    this.termoBusca = '';
    this.limparResultados();
    this.amosarResultados = false;
    this.buscando = false;
  }

  ocultarConRetraso(): void {
    // espera un pouco para que dea tempo a pulsar nun resultado antes de ocultalo
    setTimeout(() => {
      this.amosarResultados = false;
    }, 180);
  }

  limparResultados(): void {
    this.resultadosRapidos = [];
    this.resultadosArtistas = [];
    this.resultadosPerfis = [];
  }

  obterAvatarUsuario(avatar?: string): string {
    return this.usuarioService.obterUrlAvatar(avatar);
  }

  tenAvatarUsuario(avatar?: string): boolean {
    return this.obterAvatarUsuario(avatar).length > 0;
  }

  obterInicialUsuario(usuario: UsuarioPerfil): string {
    let nome = usuario.nome_usuario || usuario.name || 'U';
    return nome.charAt(0).toUpperCase();
  }

  estaAutentificado(): boolean {
    return this.authService.estaLogueado();
  }

  nonHaiResultados(): boolean {
    return (
      !this.buscando &&
      this.resultadosRapidos.length === 0 &&
      this.resultadosArtistas.length === 0 &&
      this.resultadosPerfis.length === 0
    );
  }

  cargarImaxePorDefecto(evento: Event) {
    let imaxe = evento.target as HTMLImageElement;
    imaxe.src = '/media/album-defecto.png';
  }
}