import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from '../admin-layout/admin-layout.component';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { NuevoAnimalComponent } from '../nuevo-animal/nuevo-animal.component';
import { ConfirmLeaveGuard } from '../../../core/guards/confirm-leave.guard';
import { ModificarAnimalComponent } from '../modificar-animal/modificar-animal.component';
import { RetirarAnimalComponent } from '../retirar-animal/retirar-animal.component';
import { NuevaNewComponent } from '../nueva-new/nueva-new.component';
import { EditarNewComponent } from '../editar-new/editar-new.component';
import { SolicitudDetalleComponent } from '../solicitud-detalle/solicitud-detalle.component';
import { ArchivoAdopcionesComponent } from '../archivo-adopciones/archivo-adopciones.component';
import { ApadrinamientosComponent } from '../apadrinamientos/apadrinamientos.component';
import { ApadrinamientosDetalleComponent } from '../apadrinamientos-detalle/apadrinamientos-detalle.component';
import { AdminPadrinosComponent } from '../admin-padrinos/admin-padrinos.component';
import { AdminPadrinoDetalleComponent } from '../admin-padrino-detalle/admin-padrino-detalle.component';
import { SolicitudesComponent } from '../solicitudes/solicitudes.component';


const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', component: DashboardComponent },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'nuevo-animal', component: NuevoAnimalComponent, canDeactivate: [ConfirmLeaveGuard] },
      { path: 'modificar-animal', component: ModificarAnimalComponent, canDeactivate: [ConfirmLeaveGuard] },
      { path: 'retirar-animal', component: RetirarAnimalComponent },
      { path: 'nueva-new', component: NuevaNewComponent, canDeactivate: [ConfirmLeaveGuard] },
      { path: 'editar-new', component: EditarNewComponent, canDeactivate: [ConfirmLeaveGuard] },
      { path: 'solicitudes', component: SolicitudesComponent },
      { path: 'solicitud-detalle/:idSolicitud', component: SolicitudDetalleComponent },
      { path: 'historial-adopciones', component: ArchivoAdopcionesComponent },
      { path: 'apadrinamientos', component: ApadrinamientosComponent },
      { path: 'apadrinamiento-detalle/:idApadrinamientos', component: ApadrinamientosDetalleComponent },
      { path: 'admin-padrinos', component: AdminPadrinosComponent },
      { path: 'admin-padrino-detalle/:idPadrino', component: AdminPadrinoDetalleComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
