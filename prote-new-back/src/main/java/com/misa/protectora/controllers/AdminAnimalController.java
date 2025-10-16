package com.misa.protectora.controllers;

import java.io.IOException;
import java.util.ArrayList;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.entities.Foto;
import com.misa.protectora.entities.New;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.ModeloFichaAnimal;
import com.misa.protectora.models.ModeloNew;
import com.misa.protectora.services.AnimalService;
import com.misa.protectora.services.ImageService;
import com.misa.protectora.services.NewsService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/admin/animales")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class AdminAnimalController {

	private final AnimalService animalService;

	private final NewsService newsService;

	private final ImageService imageService;
		
	public static final String ERROR_VALIDACION = "Error en la validación: ";

	@PostMapping("/crearAnimal")
	public ResponseEntity<Object> crearAnimal(@RequestBody @Validated ModeloFichaAnimal fichaAnimal,
	                                          BindingResult bindingResult) throws IOException {
	    log.info("[AnimalController][CrearAnimal] Solicitud recibida para registrar un nuevo animal: Nombre='{}', Especie='{}'",
	             fichaAnimal.getNombre(), fichaAnimal.getEspecie());

	    if (bindingResult.hasErrors()) {
	        String errorMessage = ERROR_VALIDACION + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        log.warn("[AnimalController][CrearAnimal] Error de validación al registrar animal: {}", errorMessage);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    }

	    Animal animal = animalService.registrarAnimal(fichaAnimal);
	    log.info("[AnimalController][CrearAnimal] Animal registrado con ID provisional (sin foto): {}", animal.getId());

	    animal.setFotoPrincipal(Foto.builder()
	        .animal(animal)
	        .src(fichaAnimal.getFotoPrincipal())
	        .alt("Foto principal de " + animal.getNombre())
	        .build());

	    animal = imageService.convertirImagenes(fichaAnimal.getFotos(), animal);
	    log.info("[AnimalController][CrearAnimal] Imágenes del animal procesadas correctamente para ID={}", animal.getId());

	    Animal animalFinal = animalService.guardarAnimal(animal);
	    log.info("[AnimalController][CrearAnimal] Animal guardado definitivamente con ID={}", animalFinal.getId());

	    return ResponseEntity.status(HttpStatus.CREATED).body(animalFinal);
	}


	@PutMapping("/modificarAnimal")
	public ResponseEntity<Object> actualizarAnimal(@RequestBody @Validated Animal animal, BindingResult bindingResult)
	        throws IOException {

	    log.info("[AnimalController][ActualizarAnimal] Solicitud recibida para modificar el animal con ID={}", animal.getId());

	    Animal animalDB = animalService.obtenerporId(animal.getId());

	    if (bindingResult.hasErrors() && !bindingResult.hasFieldErrors("animal")) {
	        String errorMessage = ERROR_VALIDACION + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        log.warn("[AnimalController][ActualizarAnimal] Error de validación para el animal con ID={}: {}", animal.getId(), errorMessage);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    } else if (animal.getFotoPrincipal().getSrc() == null) {
	        log.warn("[AnimalController][ActualizarAnimal] Se intentó guardar un animal sin foto principal. ID={}", animal.getId());
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
	            ModeloError.builder().causa("Debe haber una foto principal").build()
	        );
	    }

	    log.info("[AnimalController][ActualizarAnimal] Validación superada para el animal con ID={}", animal.getId());

	    ArrayList<String> fotosURL64 = new ArrayList<>();
	    for (Foto foto : animal.getFotos()) {
	        fotosURL64.add(foto.getSrc());
	    }

	    animal.getFotoPrincipal().setAnimal(animal);
	    animal = imageService.convertirImagenes(fotosURL64.toArray(new String[0]), animal);
	    log.info("[AnimalController][ActualizarAnimal] Imágenes procesadas para el animal con ID={}", animal.getId());

	    animal.setApadrinamientos(animalDB.getApadrinamientos());
	    animal.setNews(animalDB.getNews());

	    Animal animalGuardado = animalService.guardarAnimal(animal);
	    log.info("[AnimalController][ActualizarAnimal] Animal actualizado correctamente con ID={}", animalGuardado.getId());

	    return ResponseEntity.status(HttpStatus.CREATED).body(animalGuardado);
	}


	@DeleteMapping("/eliminarAnimal/{idAnimal}")
	public void eliminarAnimal(@PathVariable Long idAnimal) {
	    log.info("[AnimalController][EliminarAnimal] Petición recibida para retirar animal con ID={}", idAnimal);
	    animalService.retirarAnimal(idAnimal);
	    log.info("[AnimalController][EliminarAnimal] Petición procesada. Animal con ID={} retirado.", idAnimal);
	}


	@PutMapping("/actualizarNews")
	public ResponseEntity<Object> actualizarNews(@RequestBody @Validated ModeloNew noticia,
	        BindingResult bindingResult) {

	    log.info("[NewsController][ActualizarNews] Solicitud recibida para actualizar noticia con ID={}", noticia.getId());

	    Animal animal = animalService.obtenerporId(noticia.getAnimal().getId());

	    if (bindingResult.hasErrors() && !bindingResult.hasFieldErrors("id")) {
	        String errorMessage = ERROR_VALIDACION + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        log.warn("[NewsController][ActualizarNews] Error de validación al actualizar noticia con ID={}: {}", noticia.getId(), errorMessage);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    }

	    if (animal == null) {
	        log.error("[NewsController][ActualizarNews] El animal vinculado a la noticia con ID={} resultó nulo. AnimalId={}", noticia.getId(), noticia.getAnimal().getId());
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("El animal vinculado a la noticia resultó nulo").build());
	    }

	    log.info("[NewsController][ActualizarNews] Datos válidos. Procediendo a mapear y guardar la noticia con ID={}", noticia.getId());

	    New noticiaMapeada = New.builder()
	            .id(noticia.getId())
	            .titular(noticia.getTitular())
	            .texto(noticia.getTexto())
	            .fecha(noticia.getFecha())
	            .animal(animal)
	            .build();

	    New noticiaGuardada = newsService.actualizarNew(noticiaMapeada);

	    log.info("[NewsController][ActualizarNews] Noticia con ID={} actualizada correctamente.", noticiaGuardada.getId());
	    return ResponseEntity.status(HttpStatus.CREATED).body(noticiaGuardada);
	}


	@DeleteMapping("/eliminarNew/{noticiaId}")
	public void eliminarNew(@PathVariable Long noticiaId) {
	    log.info("[NewsController][EliminarNew] Solicitud recibida para eliminar noticia con ID={}", noticiaId);

	    New noticia = newsService.obtenerPorId(noticiaId);
	    if (noticia == null) {
	        log.warn("[NewsController][eliminarNew] No se encontró ninguna noticia con ID={}. No se realizará ninguna acción.", noticiaId);
	        return;
	    }

	    Animal animal = noticia.getAnimal();
	    if (animal != null) {
	        animal.getNews().remove(noticia);
	        log.debug("[NewsController][EliminarNew] Noticia con ID={} eliminada del set de noticias del animal con ID={}", noticiaId, animal.getId());
	    } else {
	        log.warn("[NewsController][EliminarNew] La noticia con ID={} no tiene un animal asociado. Se continuará con la eliminación.", noticiaId);
	    }

	    newsService.eliminarNew(noticiaId);
	    log.info("[NewsController][EliminarNew] Noticia con ID={} eliminada correctamente.", noticiaId);
	}


	@GetMapping("/obtenerAnimalesAdmin")
	public ResponseEntity<Iterable<Animal>> obtenerAnimalesAdmin(){
		Iterable<Animal> animales = animalService.obtenerTodos();
		
		return ResponseEntity.ok(animales);
		
	}

}
