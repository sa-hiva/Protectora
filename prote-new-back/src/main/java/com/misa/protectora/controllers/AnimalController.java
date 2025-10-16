package com.misa.protectora.controllers;

import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.models.AnimalDTO;
import com.misa.protectora.services.AnimalService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/public/animales")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class AnimalController {


	private final AnimalService animalService;
	

	
	@GetMapping("/all")
	public ResponseEntity<Iterable<AnimalDTO>> obtenerTodos() {
	    log.info("[AnimalController][ObtenerTodos] Se han pedido todos los animales");

	    Set<AnimalDTO> animales =animalService.obtenerAnimalesPublicos();
	    
	    if (animales.isEmpty()) {
	        return ResponseEntity.noContent().build(); // 204 No Content
	    }
	    
	    return ResponseEntity.ok(animales);
	}


}
