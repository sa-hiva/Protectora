package com.misa.protectora.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.entities.ArchivoSolicitud;
import com.misa.protectora.entities.Solicitud;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.ReferenciaAdopcion;
import com.misa.protectora.services.ArchivoSolicitudService;
import com.misa.protectora.services.SolicitudService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/admin/adopcion")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class AdminSolicitudController {


	private final SolicitudService solicitudService;

	private final ArchivoSolicitudService archivoSolicitudService;

	@GetMapping("/obtenerSolicitudes")
	public ResponseEntity<Iterable<Solicitud>> obtenerSolicitudes() {
		Iterable<Solicitud> solicitudes = solicitudService.obtenerSolicitudes();
		log.info("[AdminSolicitudController][ObtenerSolicitudes] Se van a consultar las solicitudes de adopción");

		if (solicitudes == null || !solicitudes.iterator().hasNext()) {
			return ResponseEntity.noContent().build(); // 204 No Content si no hay animales
		}
		return ResponseEntity.ok(solicitudes);
	}

	@PutMapping("/actualizarSolicitud/{accion}")
	public ResponseEntity<Object> actualizarSolicitud(@Valid @RequestBody Solicitud solicitud,
	        BindingResult bindingResult, @PathVariable String accion) {

	    log.info("[AdminSolicitudController][ActualizarSolicitud] Iniciando actualización de solicitud. ID: {}, Acción: {}", 
	             solicitud.getId(), accion);

	    if (bindingResult.hasErrors()) {
	        String errorMessage = String.format(
	            "[AdminSolicitudController][ActualizarSolicitud] ❌ Error de validación en la solicitud ID %s: %s",
	            solicitud.getId(),
	            bindingResult.getAllErrors().get(0).getDefaultMessage()
	        );
	        log.error(errorMessage);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    }

	    try {
	        log.debug("[AdminSolicitudController][ActualizarSolicitud] Resolviendo solicitud con acción: {}", accion);
	        solicitud = solicitudService.resolverSolicitud(solicitud, accion);

	        log.debug("[AdminSolicitudController][ActualizarSolicitud] Guardando solicitud actualizada. ID: {}", solicitud.getId());
	        Solicitud solicitudGuardada = solicitudService.guardarSolicitud(solicitud);

	        log.info("[AdminSolicitudController][ActualizarSolicitud] ✅ Solicitud actualizada correctamente. ID: {}", solicitudGuardada.getId());
	        return ResponseEntity.status(HttpStatus.CREATED).body(solicitudGuardada);

	    } catch (Exception e) {
	        log.error("[AdminSolicitudController][ActualizarSolicitud] ❌ Error actualizando solicitud ID {}: {}", 
	                  solicitud.getId(), e.getMessage(), e);
	        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                             .body("Ocurrió un error al actualizar la solicitud.");
	    }
	}


	@GetMapping("/obtenerReferenciaArchivo")
	public ResponseEntity<Object> obtenerReferenciaArchivo(@RequestParam String email, @RequestParam Long animalId) {

	    log.info("[AdminSolicitudController][ObtenerReferenciaArchivo] Solicitud recibida para verificar referencias de adopción. Email: {}, AnimalID: {}", email, animalId);

	    if (email == null || email.isBlank()) {
	        log.warn("[AdminSolicitudController][ObtenerReferenciaArchivo] El email recibido está vacío o nulo.");
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se recibió un email para comprobar").build());
	    }

	    if (animalId == null || animalId < 1) {
	        log.warn("[AdminSolicitudController][ObtenerReferenciaArchivo] El ID del animal recibido no es válido: {}", animalId);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se recibió un animal válido para comprobar").build());
	    }

	    Boolean animalDenegadoAntes = archivoSolicitudService.animalDenegadoAntes(email, animalId);
	    Boolean adoptadoAntes = archivoSolicitudService.adoptadoAntes(email);

	    log.info("[AdminSolicitudController][ObtenerReferenciaArchivo] Resultado - AdoptadoAntes: {}, AnimalDenegadoAntes: {}", adoptadoAntes, animalDenegadoAntes);

	    return ResponseEntity.ok(ReferenciaAdopcion.builder()
	            .adoptadoAntes(adoptadoAntes)
	            .animalDenegadoAntes(animalDenegadoAntes)
	            .build());
	}

	
	@GetMapping("/obtenerAdopcionesPasadas")
	public ResponseEntity<List<ArchivoSolicitud>> obtenerAdopcionesPasadas(){
		log.info("[AdminSolicitudController][ObtenerAdopcionesPasadas] Se van a consultar las adopciones pasadas");
		return ResponseEntity.ok(archivoSolicitudService.obtenerAdopcionesPasadas());
	}

}
