import { Component, HostListener } from '@angular/core';
import { AdminFichaNewComponent } from "../../../core/components/admin/admin-ficha-new/admin-ficha-new.component";

@Component({
  selector: 'app-nueva-new',
  standalone: true,
  imports: [AdminFichaNewComponent],
  templateUrl: './nueva-new.component.html',
  styleUrl: './nueva-new.component.scss'
})
export class NuevaNewComponent {

  formTouched = false;

  get noPuedeSalir(): boolean {
    return this.formTouched;
  }

  markFormAsTouched(value: boolean) {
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
