export interface Review {
  id?: number;
  user_id?: number;

  album_id: string;
  album_titulo: string;
  album_artista: string;
  album_portada?: string;

  titulo?: string;
  contido?: string;
  puntuacion: number;

  created_at?: string;
  updated_at?: string;

  user?: {
    id: number;
    name: string;
    nome_usuario: string;
    avatar?: string;
    rol?: string;
  };
}