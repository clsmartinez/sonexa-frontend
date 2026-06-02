import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, catchError, forkJoin, switchMap } from 'rxjs';

import {
  Album,
  Cancion,
  DetalleAlbum,
  ArtistaResultado,
  TipoBusca,
  LastFmAlbumInfo,
  LastFmAlbumSearch,
  LastFmArtistTopAlbums
} from '../interfaces/album';

@Injectable({
  providedIn: 'root'
})
export class AlbumService {
  private lastFmUrl = 'https://ws.audioscrobbler.com/2.0/';
  private lastFmApiKey = '5eff33123dc786148d57674aedfb7aca';

  constructor(private http: HttpClient) { }

  buscarAlbums(termo: string, tipo: TipoBusca = 'album', limite: number = 12): Observable<Album[]> {
    // método xeral para buscar álbums
    // se o usuario escolle artista, cambia a outro tipo de busca
    if (tipo === 'artista') {
      return this.buscarAlbumsPorArtista(termo, limite);
    }

    return this.buscarAlbumsPorTitulo(termo, limite);
  }

  buscarAlbumsPorTitulo(termo: string, limite: number = 12): Observable<Album[]> {
    const termoLimpo = termo.trim();

    // evítanse chamadas innecesarias cando o texto aínda é moi curto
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
        // last.fm devolve unha estrutura bastante aniñada, por iso se baixa ata albummatches
        map(resposta => resposta?.results?.albummatches?.album || []),

        // pásase cada resultado ao modelo album que usa a aplicación
        map((albums: LastFmAlbumSearch[]) =>
          albums.map(album => this.mapearDesdeLastFm(album))
        ),

        // se last.fm falla, a app segue funcionando sen romper a pantalla
        catchError(() => of([]))
      );
  }

  buscarAlbumsPorArtista(termo: string, limite: number = 12): Observable<Album[]> {
    const artista = termo.trim();

    if (artista.length < 2) {
      return of([]);
    }

    return this.http
      .get<any>(this.lastFmUrl, {
        params: {
          method: 'artist.search',
          artist: artista,
          api_key: this.lastFmApiKey,
          format: 'json',
          limit: '6'
        }
      })
      .pipe(
        // primeiro búscanse artistas parecidos ao termo introducido
        map(resposta => resposta?.results?.artistmatches?.artist || []),
        map((artistas: any[]) => artistas.slice(0, 5)),

        // despois, por cada artista atopado, pídense algúns dos seus álbums principais
        switchMap((artistas: any[]) => {
          if (artistas.length === 0) {
            return of([]);
          }

          const peticions = artistas.map(artistaAtopado =>
            this.http.get<LastFmArtistTopAlbums>(this.lastFmUrl, {
              params: {
                method: 'artist.gettopalbums',
                artist: artistaAtopado.name,
                api_key: this.lastFmApiKey,
                format: 'json',
                limit: '4'
              }
            }).pipe(
              map(resposta => resposta?.topalbums?.album || []),
              map((albums: LastFmAlbumSearch[] | LastFmAlbumSearch) => {
                // ás veces last.fm devolve un array e outras un único obxecto
                const listaAlbums = Array.isArray(albums) ? albums : [albums];

                return listaAlbums.map(album => this.mapearDesdeLastFm(album));
              }),
              catchError(() => of([]))
            )
          );

          // xunta todas as peticións e recorta o resultado ao límite pedido
          return forkJoin(peticions).pipe(
            map(resultados => resultados.flat().slice(0, limite))
          );
        }),
        catchError(() => of([]))
      );
  }

  obterAlbumPorId(id: string): Observable<DetalleAlbum> {
    // o id propio da app ten formato artista---titulo
    // aquí se separa outra vez para poder pedir o álbum a last.fm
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

          // aquí se crea o obxecto album co formato que usan os compoñentes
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
          // se last.fm non devolve ben o detalle, créase unha ficha mínima para non deixar a páxina rota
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

  obterAlbumsPopulares(limite: number = 12): Observable<Album[]> {
    // neste caso uso a etiqueta rock para ter unha lista estable de álbums populares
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
    // úsase na ficha dun artista para mostrar unha grella cos seus álbums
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

  buscarArtistas(termo: string, limite: number = 12): Observable<ArtistaResultado[]> {
    const termoLimpo = termo.trim();

    if (termoLimpo.length < 2) {
      return of([]);
    }

    return this.http
      .get<any>(this.lastFmUrl, {
        params: {
          method: 'artist.search',
          artist: termoLimpo,
          api_key: this.lastFmApiKey,
          format: 'json',
          limit: String(limite)
        }
      })
      .pipe(
        // búscanse artistas polo nome introducido no buscador
        map(resposta => resposta?.results?.artistmatches?.artist || []),

        // como last.fm non sempre dá imaxe de artista, pídese un álbum destacado para sacar portada
        switchMap((artistas: any[]) => {
          if (artistas.length === 0) {
            return of([]);
          }

          const peticions = artistas.map(artista =>
            this.http.get<LastFmArtistTopAlbums>(this.lastFmUrl, {
              params: {
                method: 'artist.gettopalbums',
                artist: artista.name,
                api_key: this.lastFmApiKey,
                format: 'json',
                limit: '1'
              }
            }).pipe(
              map(resposta => {
                const albums = resposta?.topalbums?.album || [];
                const primeiroAlbum = Array.isArray(albums) ? albums[0] : albums;

                const albumDestacado = primeiroAlbum
                  ? this.mapearDesdeLastFm(primeiroAlbum)
                  : undefined;

                return {
                  nome: artista.name,
                  imaxe: albumDestacado?.portada || '/media/imgs/album-defecto.jpg',
                  albumDestacado
                };
              }),
              catchError(() => of({
                nome: artista.name,
                imaxe: '/media/imgs/album-defecto.jpg',
                albumDestacado: undefined
              }))
            )
          );

          return forkJoin(peticions);
        }),
        catchError(() => of([]))
      );
  }

  private mapearDesdeLastFm(album: LastFmAlbumSearch): Album {
    // converte o formato de last.fm ao formato simple que usa sonexa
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
    // last.fm ás veces manda o artista como texto e outras como obxecto
    if (typeof artista === 'string') {
      return artista;
    }

    return artista?.name || '';
  }

  private crearIdAlbum(artista: string, titulo: string): string {
    // créase un id propio porque last.fm non sempre dá un mbid fiable
    // codificar as partes evita problemas con espazos, acentos ou barras
    return `${encodeURIComponent(artista)}---${encodeURIComponent(titulo)}`;
  }

  private obterPartesIdAlbum(id: string): { artista: string; titulo: string } {
    // desfai o id propio artista---titulo para volver aos datos separados
    const partes = id.split('---');

    return {
      artista: decodeURIComponent(partes[0] || ''),
      titulo: decodeURIComponent(partes[1] || '')
    };
  }

  private obterImaxeLastFm(imaxes?: { '#text': string; size: string }[]): string {
    // escolle a imaxe máis grande dispoñible
    // reverse faise sobre unha copia para non modificar o array orixinal
    if (!imaxes || imaxes.length === 0) {
      return '/media/album-defecto.png';
    }

    const imaxeGrande = [...imaxes].reverse().find(imaxe => imaxe['#text']);

    return imaxeGrande?.['#text'] || '/media/album-defecto.png';
  }

  private obterXenero(tags?: { name: string }[] | { name: string }): string {
    // colle o primeiro xénero que veña de last.fm
    // se non hai etiquetas, ponse música como valor xenérico
    if (!tags) {
      return 'Música';
    }

    if (Array.isArray(tags)) {
      return tags[0]?.name || 'Música';
    }

    return tags.name || 'Música';
  }

  private mapearCancions(track?: any[] | any): Cancion[] {
    // igual que cos álbums, last.fm pode devolver unha canción soa ou un array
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
}