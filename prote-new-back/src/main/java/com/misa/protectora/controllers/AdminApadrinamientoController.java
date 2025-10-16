package com.misa.protectora.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.PerfilPadrinoRequest;
import com.misa.protectora.models.StatsApadrinamiento;
import com.misa.protectora.services.ApadrinamientoService;
import com.misa.protectora.services.EventoPagoService;
import com.misa.protectora.services.LogUtilsService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/admin/apadrinamiento/")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class AdminApadrinamientoController {

	private final ApadrinamientoService apadrinamientoService;

	private final EventoPagoService eventoPagoService;
	
	private final LogUtilsService logUtilsService;
	
	
	
	@GetMapping("/obtenerPadrinos")
	public ResponseEntity<Iterable<Padrino>> obtenerPadrinos() {
		return ResponseEntity.ok(apadrinamientoService.obtenerPadrinos());

	}
	
	@GetMapping("/obtenerStatsApadrinamientos")
	public ResponseEntity<StatsApadrinamiento> obtenerStatsApadrinamientos(){
		return ResponseEntity.ok(apadrinamientoService.obtenerStatsApadrinamiento());
	}
	
	
	@PutMapping("modificarPerfilPadrinoAdmin/{padrinoId}")
	public ResponseEntity<Object> modificarPerfilPadrinoAdmin(@PathVariable Long padrinoId,
	        @Valid @RequestBody PerfilPadrinoRequest request, BindingResult bindingResult) {

	    log.info("[AdminApadrinamientoController][ModificarPerfilPadrino] Solicitud recibida para modificar el padrino con ID: {}", padrinoId);

	    if (bindingResult.hasErrors()) {
	        log.warn("[AdminApadrinamientoController][ModificarPerfilPadrino] Errores de validación en el formulario: {}", bindingResult.getAllErrors());
	        String errorMessage = "Error en la validación: " + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    }

	    Padrino padrino = apadrinamientoService.editarDatosPadrino(padrinoId, request);
	    log.info("[AdminApadrinamientoController][ModificarPerfilPadrino] Perfil del padrino con ID {} modificado correctamente", padrinoId);
	    
	    return ResponseEntity.status(HttpStatus.CREATED).body(padrino);
	}


	
	@GetMapping("obtenerHistorialPagosApadrinamiento/{suscripcionId}")
	public ResponseEntity<Object> obtenerHistorialPagosApadrinamiento(@PathVariable String suscripcionId) {

	    log.info("[AdminApadrinamientoController][HistorialPagosApadrinamiento] Solicitud para obtener pagos de la suscripción con ID: {}", suscripcionId);

	    if (suscripcionId == null || suscripcionId.isBlank()) {
	        log.warn("[AdminApadrinamientoController][HistorialPagosApadrinamiento] ID de suscripción inválido recibido: {}", suscripcionId);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se recibió una ID de suscripción válida").build());
	    }

	    var pagos = eventoPagoService.obtenerPagosDeSuscripcion(suscripcionId);

	    log.info("[AdminApadrinamientoController][HistorialPagosApadrinamiento] Se recuperaron {} pagos para la suscripción {}", 
	             pagos.size(), suscripcionId);

	    return ResponseEntity.ok(pagos);
	}

	
	@GetMapping("obtenerHistorialPagosDePadrino/{email}")
	public ResponseEntity<Object> obtenerHistorialPagosPadrino(@PathVariable String email) {

	    log.info("[AdminApadrinamientoController][HistorialPagosPadrino] Solicitud para obtener historial de pagos del padrino con email: {}", logUtilsService.ofuscarEmail(email));

	    if (email == null || email.isBlank()) {
	        log.warn("[AdminApadrinamientoController][HistorialPagosPadrino] Email inválido recibido (null o blank)");
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se recibió un email válido").build());
	    }

	    var pagos = eventoPagoService.obtenerPagosDePadrino(email);

	    log.info("[AdminApadrinamientoController][HistorialPagosPadrino] Se recuperaron {} pagos para el padrino con email {}", 
	             pagos.size(), logUtilsService.ofuscarEmail(email));

	    return ResponseEntity.ok(pagos);
	}

	
}
