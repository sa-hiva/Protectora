import { Routes } from '@angular/router';
import { IndexComponent } from './views/index/index.component';
import { PaginaDonacionesComponent } from './views/pagina-donaciones/pagina-donaciones.component';
import { NuestrosAnimalesComponent } from './views/nuestros-animales/nuestros-animales.component';
import { DetalleComponent } from './views/detalle/detalle.component';
import { AdopcionComponent } from './views/adopcion/adopcion.component';
import { ApadrinamientoComponent } from './views/apadrinamiento/apadrinamiento.component';
import { PaginaPadrinoComponent } from './views/pagina-padrino/pagina-padrino.component';
import { LoginComponent } from './views/login/login.component';
import { LoginAdminComponent } from './views/admin/login-admin/login-admin.component';
import { TerminosCondicionesComponent } from './views/terminos-condiciones/terminos-condiciones.component';
import { PoliticaPrivacidadComponent } from './views/politica-privacidad/politica-privacidad.component';
import { AdminGuard } from './core/guards/admin.guard';
import { PadrinoGuard } from './core/guards/padrino.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: IndexComponent },
  { path: 'donaciones', component: PaginaDonacionesComponent },
  { path: 'nuestros-animales', component: NuestrosAnimalesComponent },
  { path: 'animales/:nombreAnimal/:idAnimal', component: DetalleComponent },
  { path: 'adopcion', component: AdopcionComponent },
  { path: 'adopcion/:nombreAnimal/:idAnimal', component: AdopcionComponent },
  { path: 'apadrinar', component: ApadrinamientoComponent },
  { path: 'apadrinar/:nombreAnimal/:idAnimal', component: ApadrinamientoComponent },
  { path: 'apadrinar/modificar/:nombreAnimal/:idAnimal', component: ApadrinamientoComponent },
  { path: 'padrinos', component: PaginaPadrinoComponent, canActivate: [PadrinoGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'login-admin', component: LoginAdminComponent },
  { path: 'terminos-y-condiciones', component: TerminosCondicionesComponent },
  { path: 'politica-de-privacidad', component: PoliticaPrivacidadComponent },
  
  // Cargando el módulo de administración de forma perezosa
  { 
    path: 'admin', 
    loadChildren: () => import('./views/admin/admin-routing/admin.module').then(m => m.AdminModule), 
    canActivate: [AdminGuard] 
  }
];
