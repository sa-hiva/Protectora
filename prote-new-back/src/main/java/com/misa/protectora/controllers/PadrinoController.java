package com.misa.protectora.controllers;

import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.configuration.AccesoUserDetails;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.LogroPadrino;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.AliasContainer;
import com.misa.protectora.models.ApadrinamientosYLogrosDTO;
import com.misa.protectora.models.LogroDTO;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.PadrinoYTokenDTO;
import com.misa.protectora.models.PerfilPadrinoRequest;
import com.misa.protectora.models.ValidUser;
import com.misa.protectora.services.AccesoService;
import com.misa.protectora.services.ApadrinamientoService;
import com.misa.protectora.services.JwtService;
import com.misa.protectora.services.LogUtilsService;
import com.misa.protectora.services.LogroService;
import com.misa.protectora.services.StripeService;
import com.stripe.exception.StripeException;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/padrino/")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class PadrinoController {

	
	private final StripeService stripeService;
	
	private final ApadrinamientoService apadrinamientoService;
	
	private final AccesoService accesoService;

	private final LogroService logroService;
	
	private final JwtService jwtService;
	
	private final LogUtilsService logUtilsService;
	
	private static final ModeloError PADRINO_NO_ENCONTRADO_POR_EMAIL = ModeloError.builder().causa("No se ha encontrado un padrino con ese email").build();
	private static final ModeloError PADRINO_NO_ENCONTRADO_POR_ID = ModeloError.builder().causa("No se ha encontrado un padrino con ese id").build();


	@GetMapping("/obtenerPadrinoPorJWT")
	public ResponseEntity<Object> obtenerPerfilDesdeJWT(Authentication authentication) {
	    String email = authentication.getName();
	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);

	    if (padrino == null) {
	        log.warn("[PadrinoController][ObtenerPerfilDesdeJWT] No se encontró padrino con email del token: {}", logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_EMAIL);
	    }

	    return ResponseEntity.ok(padrino);
	}

	
	@PostMapping("/verificarPadrinoJWT")
	public ResponseEntity<Object> verificarPerfilDesdeJWT(Authentication authentication, @RequestBody AliasContainer alias) {
	    String email = authentication.getName();
	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);

	    if (padrino == null) {
	        log.warn("[PadrinoController][VerificarPerfilDesdeJWT] No se encontró padrino con email del token: {}", logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_EMAIL);
	    }

	    ValidUser userValid = ValidUser.builder().userValid(false).build();

	    if (!padrino.getAlias().equalsIgnoreCase(alias.getAlias())) {
	        log.info("[PadrinoController][VerificarPerfilDesdeJWT] El alias no coincide para el padrino con email: {}", logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.ok(userValid);
	    }

	    userValid.setUserValid(true);
	    return ResponseEntity.ok(userValid);
	}

	

	@GetMapping("/obtenerPadrino/{email}")
	public ResponseEntity<Object> obtenerPadrinoPorEmail(@PathVariable String email) {
	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);

	    if (padrino == null) {
	        log.warn("[PadrinoController][ObtenerPadrinoPorEmail] No se encontró padrino con email: {}", logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_EMAIL);
	    }

	    return ResponseEntity.ok(padrino);
	}


	@GetMapping("/obtenerApadrinamientos/{padrinoId}")
	public ResponseEntity<Object> obtenerApadrinamientos(@PathVariable Long padrinoId) {
		Padrino padrino = apadrinamientoService.buscarPadrinoPorId(padrinoId);

		if (padrino == null) {
		    log.warn("[ApadrinamientoController][ObtenerApadrinamientos] No se encontró padrino con ID: {}", padrinoId);
		    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_EMAIL);
		}


		return ResponseEntity.ok(padrino.getApadrinamientos());

	}

	@PostMapping("enviarEmailApadrinamiento/{suscripcionId}/{accion}")
	public ResponseEntity<Object> enviarEmailApadrinamiento(@PathVariable String suscripcionId, @PathVariable String accion) {
	    log.info("[ApadrinamientoController][EnviarEmailApadrinamiento] Intentando enviar email '{}' para suscripción ID: {}", accion, suscripcionId);

	    Apadrinamiento apadrinamiento = apadrinamientoService.buscarApadrinamientoPorSuscripcionId(suscripcionId);

	    if (apadrinamiento == null) {
	        log.warn("[ApadrinamientoController][EnviarEmailApadrinamiento] No se encontró apadrinamiento con suscripción ID: {}", suscripcionId);
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ModeloError.builder().causa("No se encontró el apadrinamiento").build());
	    }

	    String emailOfuscado = logUtilsService.ofuscarEmail(apadrinamiento.getPadrino().getEmail());

	    log.info("[ApadrinamientoController][EnviarEmailApadrinamiento] Enviando email '{}' al padrino con email: {}", accion, emailOfuscado);
	    apadrinamientoService.enviarEmailApadrinamiento(apadrinamiento, accion);

	    log.info("[ApadrinamientoController][EnviarEmailApadrinamiento] Email '{}' enviado correctamente para suscripción ID: {}", accion, suscripcionId);
	    return ResponseEntity.ok().build();
	}


	@GetMapping("/obtenerLogros/{padrinoId}")
	public ResponseEntity<Object> obtenerLogros(@PathVariable Long padrinoId) {
		Padrino padrino = apadrinamientoService.buscarPadrinoPorId(padrinoId);

		if (padrino == null) {
		    log.warn("[ApadrinamientoController][ObtenerLogros] No se encontró padrino con ID: {}", padrinoId);
		    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_ID);
		}


		return ResponseEntity.ok(logroService.obtenerLogrosDTO(padrino));
	}

	@GetMapping("obtenerApadrinamientosYLogros/{padrinoId}")
	public ResponseEntity<Object> obtenerApadrinamientosYLogros(@PathVariable Long padrinoId) {

		Padrino padrino = apadrinamientoService.buscarPadrinoPorId(padrinoId);

		if (padrino == null) {
			log.warn("[ApadrinamientoController][ObtenerApadrinamientosYLogros] No se encontró un padrino con ID: {}", padrinoId);
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_ID);
		}

		Set<LogroDTO> logros = logroService.obtenerLogrosDTO(padrino);
		ApadrinamientosYLogrosDTO dto = ApadrinamientosYLogrosDTO.builder()
				.apadrinamientos(padrino.getApadrinamientos()).logros(logros).build();
		return ResponseEntity.ok(dto);
	}

	@PutMapping("modificarPerfilPadrino/{padrinoId}")
	public ResponseEntity<Object> modificarPerfilPadrino(@PathVariable Long padrinoId, @Valid @RequestBody PerfilPadrinoRequest request, BindingResult bindingResult) {
	    
	    log.info("[PadrinoController][ModificarPerfilPadrino] Solicitud para modificar perfil de padrino con id: {}", padrinoId);

	    if (bindingResult.hasErrors()) {
	        log.warn("[PadrinoController][ModificarPerfilPadrino] Errores de validación para padrino {}: {}", padrinoId, bindingResult.getAllErrors());
	        String errorMessage = "Error en la validación: " + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                             .body(ModeloError.builder().causa(errorMessage).build());
	    }

	    Padrino padrino = apadrinamientoService.editarDatosPadrino(padrinoId, request);
	    log.info("[PadrinoController][ModificarPerfilPadrino] Perfil actualizado correctamente para padrino con id: {}", padrinoId);

	    Acceso acceso = accesoService.obtenerAccesoPorPadrinoId(padrinoId);
	    AccesoUserDetails accesoUserDetails = AccesoUserDetails.builder().acceso(acceso).build();
	    String token = jwtService.getToken(accesoUserDetails);

	    log.debug("[PadrinoController][ModificarPerfilPadrino] Token JWT generado para padrino id {}", padrinoId);

	    PadrinoYTokenDTO response = PadrinoYTokenDTO.builder()
	                                                .padrino(padrino)
	                                                .token(token)
	                                                .build();

	    return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}


	@DeleteMapping("cancelarApadrinamiento/{padrinoId}/{suscripcionId}")
	public ResponseEntity<Object> cancelarApadrinamiento(@PathVariable Long padrinoId,
	                                                     @PathVariable String suscripcionId) {
	    log.info("[PadrinoController][CancelarApadrinamiento] Solicitud para cancelar apadrinamiento. PadrinoId: {}, SuscripciónId: {}", padrinoId, suscripcionId);

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorId(padrinoId);

	    if (suscripcionId == null || suscripcionId.isBlank()) {
	        log.warn("[PadrinoController][CancelarApadrinamiento] suscripcionId vacío o nulo");
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se ha recibido una suscripción para eliminar").build());
	    }

	    if (padrino == null) {
	        log.warn("[PadrinoController][CancelarApadrinamiento] No se encontró padrino con id {}", padrinoId);
	        return ResponseEntity.status(HttpStatus.NOT_FOUND)
	                .body(PADRINO_NO_ENCONTRADO_POR_ID);
	    }

	    try {
	        stripeService.cancelarSuscripcionStripe(suscripcionId);
	        apadrinamientoService.cancelarApadrinamiento(suscripcionId);

	        log.info("[PadrinoController][CancelarApadrinamiento] Cancelación completada para suscripción {} del padrino con id {}", suscripcionId, padrinoId);

	        return ResponseEntity.ok(apadrinamientoService.buscarPadrinoPorId(padrinoId).getApadrinamientos());
	    } catch (StripeException e) {
	        log.error("[PadrinoController][CancelarApadrinamiento] Error al cancelar suscripción {} para padrino {}: {}", suscripcionId, padrinoId, e.getMessage());
	        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                .body(ModeloError.builder().causa("Ha habido un error durante la cancelación de la suscripción").build());
	    }
	}

	

	@PutMapping("/marcarLogroComoVisto/{logroId}")
	public ResponseEntity<Object> marcarLogroComoVisto(@PathVariable Long logroId, Authentication authentication) {
	    String email = authentication.getName();
	    log.info("[PadrinoController][MarcarLogroComoVisto] Inicio de petición para marcar logro {} como visto por padrino con email {}", logroId, logUtilsService.ofuscarEmail(email));

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);
	    if (padrino == null) {
	        log.warn("[PadrinoController][MarcarLogroComoVisto] No se encontró padrino con email {}", logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_POR_EMAIL);
	    }

	    if (logroId == null) {
	        log.warn("[PadrinoController][MarcarLogroComoVisto] No se recibió id de logro válido");
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se ha recibido el id del logro").build());
	    }

	    Set<LogroPadrino> logrosPadrino = padrino.getLogros();
	    LogroPadrino logro = logrosPadrino.stream()
	        .filter(l -> l.getLogro().getId().equals(logroId))
	        .findFirst()
	        .orElse(null);
	    boolean logroVisto = logro != null && logro.isVisto();

	    if (logro == null) {
	        log.warn("[PadrinoController][MarcarLogroComoVisto] El padrino con email {} no tiene el logro con id {}", logUtilsService.ofuscarEmail(email), logroId);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("El padrino no ha obtenido ese logro").build());
	    }

	    if (logroVisto) {
	        log.info("[PadrinoController][MarcarLogroComoVisto] Logro con id {} ya marcado como visto por padrino {}", logroId, logUtilsService.ofuscarEmail(email));
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("El padrino ya ha visto ese logro").build());
	    }

	    logro.setVisto(true);
	    logroService.guardarLogro(logro);

	    log.info("[PadrinoController][MarcarLogroComoVisto] Logro con id {} marcado como visto para padrino {}", logroId, logUtilsService.ofuscarEmail(email));
	    return ResponseEntity.ok(logroService.obtenerLogrosDTO(padrino));
	}


	@GetMapping("/obtenerPadrinos")
	public ResponseEntity<Iterable<Padrino>> obtenerPadrinos() {
		return ResponseEntity.ok(apadrinamientoService.obtenerPadrinos());
	}
	
	
	@DeleteMapping("eliminarPadrino/{padrinoId}")
	public ResponseEntity<Object> eliminarPadrino(@PathVariable Long padrinoId){

	    log.info("[PadrinoController][EliminarPadrino] Solicitud recibida para eliminar padrino con ID: {}", padrinoId);

	    if (padrinoId == null || padrinoId < 1) {
	        log.warn("[PadrinooController][EliminarPadrino] ID de padrino inválido recibido: {}", padrinoId);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body(ModeloError.builder().causa("No se recibió una ID de padrino válida").build());
	    }

	    apadrinamientoService.eliminarPadrinoPorId(padrinoId);
	    log.info("[PadrinoController][EliminarPadrino] Padrino con ID {} eliminado correctamente", padrinoId);

	    return ResponseEntity.noContent().build();
	}

}
