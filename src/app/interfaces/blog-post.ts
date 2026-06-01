export interface BlogPost {
  id: number;
  user_id: number;
  titulo: string;
  contido: string;
  imaxe?: string;
  album_id?: string;
  album_titulo?: string;
  album_artista?: string;
  created_at: string;
  updated_at?: string;
  user?: any;
}