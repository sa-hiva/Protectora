import { Component, HostListener } from '@angular/core';
import { AdminFichaAnimalComponent } from "../../../core/components/admin/admin-ficha-animal/admin-ficha-animal.component";

@Component({
  selector: 'app-nuevo-animal',
  standalone: true,
  imports: [AdminFichaAnimalComponent],
  templateUrl: './nuevo-animal.component.html',
  styleUrl: './nuevo-animal.component.scss'
})
export class NuevoAnimalComponent {

  formTouched = false;

  get noPuedeSalir(): boolean {
    return this.formTouched;
  }

  markFormAsTouched(value : boolean){
    this.formTouched = value;
  }
 
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: Event) {
    if (this.formTouched) {
      if (!confirm('¿Seguro que quieres salir sin guardar los cambios?')) {
        event.preventDefault();
      }
    }
   }

}
