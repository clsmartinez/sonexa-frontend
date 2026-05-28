import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, catchError } from 'rxjs';

export type TipoBusca = 'album' | 'artista' | 'perfil';

export interface Album {
  id: string;
  titulo: string;
  artista: string;
  portada: string;
  data: string;
  xenero: string;
  enlace: string;
  numeroCancions: number;
  mbid?: string;
}

export interface Artista {
  nome: string;
  imaxe: string;
}

export interface Cancion {
  titulo: string;
  duracion?: number;
  numero: number;
}

export interface DetalleAlbum {
  album: Album;
  cancions: Cancion[];
}

interface LastFmAlbumSearch {
  name: string;
  artist: string | {
    name: string;
    url?: string;
    mbid?: string;
  };
  mbid?: string;
  url: string;
  image?: { '#text': string; size: string }[];
}

interface LastFmAlbumInfo {
  album: {
    name: string;
    artist: string;
    mbid?: string;
    url: string;
    image?: { '#text': string; size: string }[];
    tracks?: {
      track?: any[] | any;
    };
    tags?: {
      tag?: { name: string }[] | { name: string };
    };
  };
}

interface LastFmArtistTopAlbums {
  topalbums: {
    album: LastFmAlbumSearch[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class AlbumService {
  private lastFmUrl = 'https://ws.audioscrobbler.com/2.0/';
  private lastFmApiKey = '5eff33123dc786148d57674aedfb7aca';

  constructor(private http: HttpClient) {}

  buscarAlbums(termo: string, tipo: TipoBusca = 'album', limite: number = 12): Observable<Album[]> {
    if (tipo === 'artista') {
      return this.buscarAlbumsPorArtista(termo, limite);
    }

    return this.buscarAlbumsPorTitulo(termo, limite);
  }

  buscarAlbumsPorTitulo(termo: string, limite: number = 12): Observable<Album[]> {
    const termoLimpo = termo.trim();

    if (termoLimpo.length < 2) {
      return of([]);
    }

    return this.http
      .get<any>(this.lastFmUrl, {
        params: {
          method: 'album.search',
          album: termoLimpo,
          api_key: this.lastFmApiKey,
          format: 'json',
          limit: String(limite)
        }
      })
      .pipe(
        map(resposta => resposta?.results?.albummatches?.album || []),
        map((albums: LastFmAlbumSearch[]) =>
          albums.map(album => this.mapearDesdeLastFm(album))
        ),
        catchError(() => of([]))
      );
  }

  buscarAlbumsPorArtista(termo: string, limite: number = 12): Observable<Album[]> {
    const artista = termo.trim();

    if (artista.length < 2) {
      return of([]);
    }

    return this.http
      .get<LastFmArtistTopAlbums>(this.lastFmUrl, {
        params: {
          method: 'artist.gettopalbums',
          artist: artista,
          api_key: this.lastFmApiKey,
          format: 'json',
          limit: String(limite)
        }
      })
      .pipe(
        map(resposta => resposta?.topalbums?.album || []),
        map((albums: LastFmAlbumSearch[]) =>
          albums.map(album => this.mapearDesdeLastFm(album))
        ),
        catchError(() => of([]))
      );
  }

  obterAlbumPorId(id: string): Observable<DetalleAlbum> {
    const { artista, titulo } = this.obterPartesIdAlbum(id);

    return this.http
      .get<LastFmAlbumInfo>(this.lastFmUrl, {
        params: {
          method: 'album.getinfo',
          artist: artista,
          album: titulo,
          api_key: this.lastFmApiKey,
          format: 'json'
        }
      })
      .pipe(
        map(resposta => {
          const albumLastFm = resposta.album;

          const cancions = this.mapearCancions(albumLastFm.tracks?.track);

          const album: Album = {
            id: this.crearIdAlbum(albumLastFm.artist, albumLastFm.name),
            titulo: albumLastFm.name,
            artista: albumLastFm.artist,
            portada: this.obterImaxeLastFm(albumLastFm.image),
            data: 'Non dispoñible',
            xenero: this.obterXenero(albumLastFm.tags?.tag),
            enlace: albumLastFm.url,
            numeroCancions: cancions.length,
            mbid: albumLastFm.mbid
          };

          return {
            album,
            cancions
          };
        }),
        catchError(() => {
          return of({
            album: {
              id,
              titulo,
              artista,
              portada: '/media/album-defecto.png',
              data: 'Non dispoñible',
              xenero: 'Música',
              enlace: '',
              numeroCancions: 0
            },
            cancions: []
          });
        })
      );
  }

  private mapearDesdeLastFm(album: LastFmAlbumSearch): Album {
    const nomeArtista = this.obterNomeArtista(album.artist);

    return {
      id: this.crearIdAlbum(nomeArtista, album.name),
      titulo: album.name,
      artista: nomeArtista,
      portada: this.obterImaxeLastFm(album.image),
      data: 'Non dispoñible',
      xenero: 'Música',
      enlace: album.url,
      numeroCancions: 0,
      mbid: album.mbid
    };
  }

  private obterNomeArtista(artista: string | { name: string }): string {
    if (typeof artista === 'string') {
      return artista;
    }

    return artista?.name || '';
  }

  private crearIdAlbum(artista: string, titulo: string): string {
    return `${encodeURIComponent(artista)}---${encodeURIComponent(titulo)}`;
  }

  private obterPartesIdAlbum(id: string): { artista: string; titulo: string } {
    const partes = id.split('---');

    return {
      artista: decodeURIComponent(partes[0] || ''),
      titulo: decodeURIComponent(partes[1] || '')
    };
  }

  private obterImaxeLastFm(imaxes?: { '#text': string; size: string }[]): string {
    if (!imaxes || imaxes.length === 0) {
      return '/media/album-defecto.png';
    }

    const imaxeGrande = [...imaxes].reverse().find(imaxe => imaxe['#text']);

    return imaxeGrande?.['#text'] || '/media/album-defecto.png';
  }

  private obterXenero(tags?: { name: string }[] | { name: string }): string {
    if (!tags) {
      return 'Música';
    }

    if (Array.isArray(tags)) {
      return tags[0]?.name || 'Música';
    }

    return tags.name || 'Música';
  }

  private mapearCancions(track?: any[] | any): Cancion[] {
    if (!track) {
      return [];
    }

    const lista = Array.isArray(track) ? track : [track];

    return lista.map((cancion, index) => ({
      titulo: cancion.name,
      duracion: Number(cancion.duration || 0),
      numero: index + 1
    }));
  }

obterAlbumsPopulares(limite: number = 12): Observable<Album[]> {
  const url = `${this.lastFmUrl}?method=tag.gettopalbums&tag=rock&api_key=${this.lastFmApiKey}&format=json&limit=${limite}`;

  return this.http.get<any>(url).pipe(
    map(resposta => {
      const albums = resposta.albums?.album || [];

      return albums.map((album: any) => this.mapearDesdeLastFm(album));
    }),
    catchError(erro => {
      console.error('Erro ao obter álbums populares:', erro);
      return of([]);
    })
  );
}

obterAlbumsArtista(nomeArtista: string, limite: number = 24): Observable<Album[]> {
  const url = `${this.lastFmUrl}?method=artist.gettopalbums&artist=${encodeURIComponent(nomeArtista)}&api_key=${this.lastFmApiKey}&format=json&limit=${limite}`;

  return this.http.get<any>(url).pipe(
    map(resposta => {
      const albums = resposta.topalbums?.album || [];

      return albums
        .map((album: any) => this.mapearDesdeLastFm(album))
        .filter((album: Album) => album.titulo && album.artista);
    }),
    catchError(erro => {
      console.error('Erro ao obter álbums do artista:', erro);
      return of([]);
    })
  );
}

buscarArtistas(termo: string, limite: number = 24): Observable<Artista[]> {
  const url = `${this.lastFmUrl}?method=artist.search&artist=${encodeURIComponent(termo)}&api_key=${this.lastFmApiKey}&format=json&limit=${limite}`;

  return this.http.get<any>(url).pipe(
    map(resposta => {
      const artistas = resposta.results?.artistmatches?.artist || [];

      return artistas
        .map((artista: any) => {
          const imaxes = artista.image || [];

          const imaxeLastFm =
            imaxes.find((img: any) => img.size === 'extralarge')?.['#text'] ||
            imaxes.find((img: any) => img.size === 'large')?.['#text'] ||
            imaxes.find((img: any) => img.size === 'medium')?.['#text'] ||
            '';

          return {
            nome: artista.name,
            imaxe: imaxeLastFm && imaxeLastFm.trim() !== ''
              ? imaxeLastFm
              : '/media/album-defecto.png'
          };
        })
        .filter((artista: Artista) => artista.nome);
    }),
    catchError(erro => {
      console.error('Erro ao buscar artistas:', erro);
      return of([]);
    })
  );
}
}