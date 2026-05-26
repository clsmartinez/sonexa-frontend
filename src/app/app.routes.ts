import { Routes } from '@angular/router';

import { InicioComponent } from './paxinas/inicio/inicio.component';
import { BlogComponent } from './paxinas/blog/blog.component';
import { EntradaBlogComponent } from './paxinas/entrada-blog/entrada-blog.component';
import { FichaAlbumComponent } from './paxinas/ficha-album/ficha-album.component';
import { PerfilComponent } from './paxinas/perfil/perfil.component';
import { IniciarSesionComponent } from './paxinas/iniciar-sesion/iniciar-sesion.component';
import { RexistroComponent } from './paxinas/rexistro/rexistro.component';
import { ResultadosBuscaComponent } from './paxinas/resultados-busca/resultados-busca.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'blog', component: BlogComponent },
  { path: 'blog/entrada', component: EntradaBlogComponent },
  { path: 'album/:id', component: FichaAlbumComponent },
  { path: 'perfil', component: PerfilComponent },
  { path: 'iniciar-sesion', component: IniciarSesionComponent },
  { path: 'rexistro', component: RexistroComponent },
  { path: 'buscar', component: ResultadosBuscaComponent },
  { path: 'perfil/:id', component: PerfilComponent },
  { path: 'blog/:id', component: EntradaBlogComponent },
  { path: '**', redirectTo: '' }
];