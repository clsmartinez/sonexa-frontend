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