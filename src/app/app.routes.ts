import { Routes } from '@angular/router';

import { InicioComponent } from './paxinas/inicio/inicio.component';
import { BlogComponent } from './paxinas/blog/blog.component';
import { EntradaBlogComponent } from './paxinas/entrada-blog/entrada-blog.component';
import { FichaAlbumComponent } from './paxinas/ficha-album/ficha-album.component';
import { PerfilComponent } from './paxinas/perfil/perfil.component';
import { IniciarSesionComponent } from './paxinas/iniciar-sesion/iniciar-sesion.component';
import { RexistroComponent } from './paxinas/rexistro/rexistro.component';
import { ResultadosBuscaComponent } from './paxinas/resultados-busca/resultados-busca.component';
import { ReviewsAlbumComponent } from './paxinas/reviews-album/reviews-album.component';
import { AvisoLegalComponent } from './paxinas/aviso-legal/aviso-legal.component';
import { DeclaracionResponsabilidadComponent } from './paxinas/declaracion-responsabilidad/declaracion-responsabilidad.component';
import { FichaArtistaComponent } from './paxinas/ficha-artista/ficha-artista.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'blog', component: BlogComponent },
  { path: 'blog/entrada', component: EntradaBlogComponent },
  { path: 'album/:id', component: FichaAlbumComponent },
  { path: 'artista/:nome', component: FichaArtistaComponent },
  { path: 'album/:id/reviews', component: ReviewsAlbumComponent },
  { path: 'perfil', component: PerfilComponent, canActivate: [authGuard] },
  { path: 'iniciar-sesion', component: IniciarSesionComponent },
  { path: 'rexistro', component: RexistroComponent },
  { path: 'buscar', component: ResultadosBuscaComponent },
  { path: 'perfil/:id', component: PerfilComponent },
  { path: 'blog/:id', component: EntradaBlogComponent },
  { path: 'aviso-legal', component: AvisoLegalComponent },
  { path: 'declaracion-responsabilidad', component: DeclaracionResponsabilidadComponent },
  { path: '**', redirectTo: '' }
];