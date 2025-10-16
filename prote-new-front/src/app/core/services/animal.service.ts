import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, of, tap } from "rxjs";
import { AnimalCompleto } from "../models/animal-completo.model";
import { AnimalSimple } from "../models/animal-simple.model";
import { NewABackend } from "../models/newABackend.model";
import { FichaAnimal } from "../models/ficha-animal.model";
import { New } from "../models/new.model";
import { AnimalAdmin } from "../models/animal-admin.model";

@Injectable({
  providedIn: 'root'
})
export class AnimalService {
  private readonly api = '/api'; // Ruta base configurada en proxy.conf.json
  constructor(private readonly http: HttpClient) { }

  animalesCompletos: AnimalCompleto[] = [];
  animalesSimples: AnimalSimple[] = [];
  animalesAdmin: AnimalAdmin[] = [];

  getAllAnimals(): Observable<AnimalCompleto[]> {
    if (this.animalesCompletos.length > 0) {
      return of(this.animalesCompletos);
    } else {
      return this.descargarAnimales();
    }
  }

  descargarAnimales(): Observable<AnimalCompleto[]> {
    return this.http.get<AnimalCompleto[]>(`${this.api}/public/animales/all`).pipe(
      tap((data) => {
        const sortedData = [...data].sort((a, b) => a.id - b.id);
        this.animalesCompletos = sortedData;
        this.animalesSimples = this.simplificarAnimales(sortedData);
      })
    );
  }
  

  //Pipe tap es para hacer cosas en segundo plano (tipo async), y si quieres que sean
  //sinc, se puede hacer con SwitchMap, y entonces el metodo esperara a que termine el
  //switchMap para seguir con el siguiente paso.
  modificarAnimal(animal: AnimalCompleto): Observable<AnimalCompleto> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<AnimalCompleto>(`${this.api}/admin/animales/modificarAnimal`, animal, { headers }).pipe(
      tap(() => this.descargarAnimales().subscribe()) 
    );
  }

  crearAnimal(fichaAnimal: FichaAnimal): Observable<AnimalCompleto> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<AnimalCompleto>(`${this.api}/admin/animales/crearAnimal`, fichaAnimal, { headers }).pipe(
      tap(animalCompleto => {
        // Al recibir la respuesta, agregamos el animal a la lista
        this.animalesCompletos.push(animalCompleto);
        this.animalesSimples = this.simplificarAnimales(this.animalesCompletos);
      })
    );
  }

  eliminarAnimalPorId(idAnimal : number) : Observable<void>{
    return this.http.delete<void>(`${this.api}/admin/animales/eliminarAnimal/${idAnimal}`).pipe(
      tap(() => {
        this.animalesCompletos = this.animalesCompletos.filter(animal => animal.id !== idAnimal);
        this.animalesSimples = this.simplificarAnimales(this.animalesCompletos);
      }));
  }

  actualizarNews(newABackend: NewABackend): Observable<New> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.put<New>(`${this.api}/admin/animales/actualizarNews`, newABackend, { headers });
  }
  
  eliminarNew(noticiaId : number): Observable<void>{
    return this.http.delete<void>(`${this.api}/admin/animales/eliminarNew/${noticiaId}`);
  }

  obtenerAnimalesAdmin(): Observable<AnimalAdmin[]> {
    return this.http.get<AnimalAdmin[]>(`${this.api}/admin/animales/obtenerAnimalesAdmin`).pipe(
      tap((data) => {
        // esto tenismos antes de sonar, por si nos da problemas this.animalesAdmin = data.sort((a, b) => a.id - b.id);
        this.animalesAdmin = [...data].sort((a, b) => a.id - b.id);
      })
    );
  }
  
  private simplificarAnimales(animales: AnimalCompleto[]): AnimalSimple[] {
    return animales.map((animal) => ({
      id: animal.id,
      nombre: animal.nombre,
      foto: animal.fotoPrincipal.src, //Poner foto genérica por si esto llega vacío
      fotoAlt: animal.fotoPrincipal.alt,
      raza: animal.raza,
      especie: animal.especie,
      sexo: animal.sexo,
      size: animal.size,
      actividad: animal.actividad,
      edad: animal.edad,
      rangoEdad: animal.rangoEdad,
      necesidades: animal.necesidades,
      otros: animal.otros,
      fechaEntrada: animal.fechaEntrada,
      fechaAdopcion: animal.fechaAdopcion
    }));
  }
}
