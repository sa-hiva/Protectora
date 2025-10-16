import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {

  constructor(private readonly router : Router) {};

  irANuevoAnimal(){
    console.log("Vamos a crear un nuevo animal");
    this.router.navigate(['admin/nuevo-animal']);
  }

  irAModificarAnimal(){
    console.log("Vamos a editar un animal");
    this.router.navigate(['admin/modificar-animal']);
  }
 
  irANuevaNew(){
    console.log("Vamos a añadir una nueva new");
    this.router.navigate(['admin/nueva-new']);
  }

  irARetirarAnimal(){
    console.log("Vamos a retirar un animal");
    this.router.navigate(['admin/retirar-animal']);
  }

  irAEditarNew(){
    console.log("Vamos a retirar un animal");
    this.router.navigate(['admin/editar-new']);
  }

}
