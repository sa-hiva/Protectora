import { Injectable } from '@angular/core';
import { CanDeactivate} from '@angular/router';

@Injectable ({ providedIn: 'root' })
export class ConfirmLeaveGuard implements CanDeactivate<any> {

  canDeactivate(component: any) {
    if (component.noPuedeSalir) {
      return confirm('¿Seguro que quieres salir sin guardar los cambios?');
    } else {
      return true;
    }
  }
}