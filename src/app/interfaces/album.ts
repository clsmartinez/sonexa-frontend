export interface Album {
  id: string;
  titulo: string;
  artista: string;
  portada: string;
  enlace: string;
  numeroCancions: number;
  mbid?: string;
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

export interface ArtistaResultado {
  nome: string;
  imaxe: string;
  albumDestacado?: Album;
}

export type TipoBusca = 'album' | 'artista' | 'perfil';

//interfaces da api

export interface LastFmAlbumSearch {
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

export interface LastFmAlbumInfo {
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

export interface LastFmArtistTopAlbums {
  topalbums: {
    album: LastFmAlbumSearch[];
  };
}