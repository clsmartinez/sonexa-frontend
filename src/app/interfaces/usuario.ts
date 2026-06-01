export interface Usuario {
  id: number;
  name: string;
  nome_usuario: string;
  email: string;
  avatar?: string;
  bio?: string;
  rol: 'usuario' | 'admin';
}

export interface UsuarioPerfil {
  id: number;
  name: string;
  nome_usuario: string;
  avatar?: string;
  bio?: string;
  rol: 'usuario' | 'admin';
  reviews?: any[];
}