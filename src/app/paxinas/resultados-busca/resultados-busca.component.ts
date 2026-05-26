import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Album, AlbumService, TipoBusca } from '../../servizos/album.service';

@Component({
  selector: 'app-resultados-busca',
  standalone:true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resultados-busca.component.html',
  styleUrl: './resultados-busca.component.css'
})
export class ResultadosBuscaComponent implements OnInit {
  termo = '';
  tipo: TipoBusca = 'album';

  albums: Album[] = [];
  cargando = false;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.termo = params.get('termo') || '';
      this.tipo = (params.get('tipo') as TipoBusca) || 'album';

      if (this.termo.trim().length > 0) {
        this.buscarAlbums();
      }
    });
  }

  buscarAlbums(): void {
    this.cargando = true;
    this.mensaxe = '';

    this.albumService.buscarAlbums(this.termo, this.tipo, 24).subscribe({
      next: albums => {
        this.albums = albums;
        this.cargando = false;

        if (albums.length === 0) {
          this.mensaxe = 'Non se atoparon álbums para esta busca.';
        }
      },
      error: () => {
        this.cargando = false;
        this.mensaxe = 'Houbo un erro ao cargar os resultados.';
      }
    });
  }
}