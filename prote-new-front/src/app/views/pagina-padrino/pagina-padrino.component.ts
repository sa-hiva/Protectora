  import { Component, OnInit } from '@angular/core';
  import { Padrino } from '../../core/models/padrino.model';
  import { ContenedorScrollComponent } from "../../core/components/padrino/contenedor-scroll/contenedor-scroll.component";
  import { ApadrinamientoService } from '../../core/services/apadrinamiento.service';
  import { CommonModule } from '@angular/common';
  import { MenuLateralComponent } from "./menu-lateral/menu-lateral.component";
  import { Router } from '@angular/router';

  @Component({
    selector: 'app-pagina-padrino',
    standalone: true,
    imports: [ContenedorScrollComponent, CommonModule, MenuLateralComponent],
    templateUrl: './pagina-padrino.component.html',
    styleUrl: './pagina-padrino.component.scss'
  })
  export class PaginaPadrinoComponent implements OnInit {
    padrino!: Padrino;
    mostrar: string = 'perfil-pagina';

    menuOpen = false;

    constructor(private readonly apadrinamientoService: ApadrinamientoService, private readonly router: Router) { }

    ngOnInit() {

      const jwt = localStorage.getItem('token');
      console.log("El JWT es: ", jwt);
      if (jwt) {
        this.apadrinamientoService.obtenerPadrinoPorJWT().subscribe({
          next: (data) => {
            this.padrino = data;
            console.log("El padrino es: ", this.padrino);
          },
          error: (error) => {
            console.log("Ha habido un error descargando el padrino", error);
            localStorage.removeItem('token');
          },
          complete: () => {
            console.log("Ya terminaste de descargar el padrino")
          }
        });
      } else {
        this.router.navigate(['/login']);
      }

    }

    toggleMenu() {
      this.menuOpen = !this.menuOpen;
      document.body.classList.toggle('menu-open', this.menuOpen);
    }

  }
