import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Album } from '../../interfaces/album';
import { AlbumService } from '../../servizos/album.service';

@Component({
  selector: 'app-ficha-artista',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ficha-artista.component.html',
  styleUrl: './ficha-artista.component.css'
})
export class FichaArtistaComponent implements OnInit {
  nomeArtista = '';
  albums: Album[] = [];

  cargando = true;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService
  ) { }

  ngOnInit(): void {
    // colle o nome do artista desde a url e carga os seus álbums
    this.route.paramMap.subscribe(params => {
      const nome = params.get('nome');

      if (!nome) {
        this.mensaxe = 'Non se indicou ningún artista.';
        this.cargando = false;
        return;
      }

      this.nomeArtista = decodeURIComponent(nome);
      this.cargarAlbumsArtista();
    });
  }

  cargarAlbumsArtista(): void {
    // limpa o estado anterior para que non queden álbums doutro artista mentras carga
    this.cargando = true;
    this.mensaxe = '';
    this.albums = [];

    this.albumService.obterAlbumsArtista(this.nomeArtista, 24).subscribe({
      next: albums => {
        this.albums = albums;
        this.cargando = false;

        if (albums.length === 0) {
          this.mensaxe = 'Non se atoparon álbums para este artista.';
        }
      },
      error: erro => {
        console.error('Erro ao cargar ficha de artista:', erro);
        this.mensaxe = 'Non se puido cargar a ficha do artista.';
        this.cargando = false;
      }
    });
  }
}