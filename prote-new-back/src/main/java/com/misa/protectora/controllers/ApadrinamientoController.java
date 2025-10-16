package com.misa.protectora.controllers;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.configuration.AccesoUserDetails;
import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.configuration.Rol;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.AliasEmailCheck;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.misa.protectora.models.ApadrinamientosYLogrosDTO;
import com.misa.protectora.models.CodigoAccesoRequest;
import com.misa.protectora.models.CredencialPago;
import com.misa.protectora.models.EmailRequest;
import com.misa.protectora.models.ExistePadrino;
import com.misa.protectora.models.LogroDTO;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.SuscripcionResponse;
import com.misa.protectora.models.TokenResponse;
import com.misa.protectora.services.AccesoService;
import com.misa.protectora.services.ApadrinamientoService;
import com.misa.protectora.services.EventBusService;
import com.misa.protectora.services.EventoPagoService;
import com.misa.protectora.services.JwtService;
import com.misa.protectora.services.LogUtilsService;
import com.misa.protectora.services.LogroService;
import com.misa.protectora.services.StripeService;
import com.stripe.exception.CardException;
import com.stripe.exception.StripeException;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/public/apadrinamiento/")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class ApadrinamientoController {

	private final StripeService stripeService;

	private final ApadrinamientoService apadrinamientoService;
	
	private final EventBusService<CredencialPago> credencialEventBusService;
	
	private final AccesoService accesoService;
	
	private final LogroService logroService;

	private final EventoPagoService eventoPagoService;
	
	private final EventBusService<Apadrinamiento> apadrinamientoEventBusService;
	
	private final JwtService jwtService;
	
	private final LogUtilsService logUtilsService;
	
	private static final String ERROR_CREAR_SUSCRIPCION = "Error al crear la suscripción: ";
	private static final String PADRINO_NO_ENCONTRADO_ID = "No se ha encontrado un padrino con ese id: {}";
	private static final String PADRINO_NO_ENCONTRADO_EMAIL = "No se ha encontrado un padrino con ese email: {}";
	private static final ModeloError  PADRINO_NO_ENCONTRADO_ID_ERROR = ModeloError.builder().causa(PADRINO_NO_ENCONTRADO_ID).build();
	private static final ModeloError  PADRINO_NO_ENCONTRADO_EMAIL_ERROR = ModeloError.builder().causa(PADRINO_NO_ENCONTRADO_EMAIL).build();


	@PostMapping("/crearSuscripcion")
	public ResponseEntity<Object> crearSuscripcion(@RequestBody ApadrinamientoRequest request) {

	    String emailOfuscado = logUtilsService.ofuscarEmail(request.getEmail());
	    String importeOfuscado = logUtilsService.ofuscarTexto(String.valueOf(request.getImporte()));
	    log.info("[ApadrinamientoController][CrearSuscripcion] Solicitud de suscripción recibida para email: {}, importe: {}", emailOfuscado, importeOfuscado);

	    try {
	        String suscripcionId = stripeService.crearSuscripcion(request);
	        log.info("[ApadrinamientoController][CrearSuscripcion] Suscripción creada exitosamente en Stripe. ID: {}", suscripcionId);

	        // Esperamos el webhook con la credencial de pago
	        CompletableFuture<CredencialPago> futureCredencial = credencialEventBusService.waitFor(suscripcionId);
	        log.debug("[ApadrinamientoController][CrearSuscripcion] Esperando credencial de pago para suscripción ID: {}", suscripcionId);

	        CredencialPago credencial = futureCredencial.get(5, TimeUnit.MINUTES);

	        SuscripcionResponse response = SuscripcionResponse.builder()
	                .suscripcionId(suscripcionId)
	                .clientSecret(credencial.getClientSecret())
	                .build();

	        log.info("[ApadrinamientoController][CrearSuscripcion] Suscripción completada y credencial recibida correctamente. Suscripción ID: {}", suscripcionId);
	        return ResponseEntity.status(HttpStatus.CREATED).body(response);

	    } catch (StripeException e) {
	        log.warn("[ApadrinamientoController][CrearSuscripcion] StripeException al crear suscripción para email: {}. Código: {}, Mensaje: {}", emailOfuscado, e.getCode(), logUtilsService.ofuscarTexto(e.getMessage()), e);

	        if (e instanceof CardException) {
	            Padrino padrino = apadrinamientoService.obtenerPadrinoPorEmail(request.getEmail());
	            EventoPago evento = EventoPago.builder()
	                    .estadoPago(EstadoPago.RECHAZADO)
	                    .padrinoId(padrino != null ? padrino.getId() : null)
	                    .suscripcionId("")
	                    .importe(request.getImporte())
	                    .causa(e.getCode())
	                    .email(request.getEmail()) // No ofuscado aquí porque va al registro, no al log.
	                    .build();

	            eventoPagoService.registrarEvento(evento);
	            log.info("[ApadrinamientoController][CrearSuscripcion] Evento de pago RECHAZADO registrado para email: {}", emailOfuscado);
	        } else {
	            log.error("[ApadrinamientoController][CrearSuscripcion] StripeException no manejada como CardException. Código: {}, Mensaje: {}", e.getCode(), e.getMessage(), e);
	        }

	        return ResponseEntity.status(500).body(ModeloError.builder().causa(ERROR_CREAR_SUSCRIPCION + e.getCode()).build());

	    } catch (ExecutionException | TimeoutException e) {
	        log.error("[ApadrinamientoController][CrearSuscripcion] Timeout o ExecutionException esperando la credencial de pago para email: {}. Causa: {}, Mensaje: {}", emailOfuscado, e.getCause(), e.getMessage(), e);
	        return ResponseEntity.status(500).body(ModeloError.builder().causa(ERROR_CREAR_SUSCRIPCION + e.getMessage()).build());

	    } catch (InterruptedException e) {
	        log.error("[ApadrinamientoController][CrearSuscripcion] Interrupción mientras se esperaba credencial de pago para email: {}. Mensaje: {}", emailOfuscado, e.getMessage(), e);
	        Thread.currentThread().interrupt();
	        return ResponseEntity.status(500).body(ModeloError.builder().causa(ERROR_CREAR_SUSCRIPCION + e.getMessage()).build());
	    }
	}



	@PostMapping("/comprobarPadrinoExistente")
	public ResponseEntity<ExistePadrino> comprobarSiExistePadrino(@RequestBody EmailRequest request){
		Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(request.getEmail());
		return ResponseEntity.ok(ExistePadrino.builder().padrinoExistente(padrino != null).build());
	}
	

	@PostMapping("/generarCodigoPadrino")
	public ResponseEntity<Padrino> generarCodigoPadrino(@RequestBody EmailRequest request) {
	    String email = request.getEmail();
	    String emailOfuscado = logUtilsService.ofuscarEmail(email);

	    log.info("[ApadrinamientoController][GenerarCodigoPadrino] Solicitud de generación de código de acceso para email: {}", emailOfuscado);

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);
	    Acceso acceso = accesoService.obtenerAccesoPorEmail(email);

	    if (padrino == null) {
	        log.info("[ApadrinamientoController][GenerarCodigoPadrino] No se encontró un padrino asociado al email: {}", emailOfuscado);
	        acceso = acceso == null ? Acceso.builder().email(email.toLowerCase().trim()).build() : acceso;
	    } else {
	        acceso = accesoService.obtenerAccesoPorPadrinoId(padrino.getId());

	        if (!email.equals(padrino.getEmail())) {
	            log.warn("[ApadrinamientoController][GenerarCodigoPadrino] El email proporcionado ({}) no coincide con el del padrino con ID: {}", emailOfuscado, padrino.getId());
	            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(padrino);
	        }

	        log.info("[ApadrinamientoController][GenerarCodigoPadrino] Padrino encontrado con ID: {} para email: {}", padrino.getId(), emailOfuscado);
	    }

	    String codigoAcceso = accesoService.generarCodigo();
	    acceso.setCodigo(codigoAcceso);
	    acceso.setUltimoAcceso(LocalDateTime.now());

	    accesoService.enviarEmailAcceso(padrino, acceso); 
	    log.info("[ApadrinamientoController][GenerarCodigoPadrino] Código de acceso generado y enviado por email a: {}", emailOfuscado);

	    if (padrino != null) {
	        apadrinamientoService.guardarPadrino(padrino);
	        log.debug("[ApadrinamientoController][GenerarCodigoPadrino] Datos del padrino actualizados en base de datos. ID: {}", padrino.getId());
	    }

	    accesoService.guardarAcceso(acceso);
	    log.info("[ApadrinamientoController][GenerarCodigoPadrino] Acceso guardado correctamente para email: {}", emailOfuscado);

	    return ResponseEntity.ok().build();
	}

	

	@PostMapping("/validarCodigoPadrino")
	public ResponseEntity<Object> validarCodigoAcceso(@RequestBody CodigoAccesoRequest accesoRequest) {
	    String emailOriginal = accesoRequest.getEmail();
	    String email = emailOriginal.toLowerCase().trim();
	    String emailOfuscado = logUtilsService.ofuscarEmail(email);

	    log.info("[ApadrinamientoController][ValidarCodigoPadrino] Solicitud de validación de código recibida para el email: {}", emailOfuscado);

	    Acceso acceso = accesoService.obtenerAccesoPorEmail(email);

	    if (accesoRequest.getCodigo() == null) {
	        log.warn("[ApadrinamientoController][ValidarCodigoPadrino] Código no proporcionado en la solicitud para email: {}", emailOfuscado);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	            .body(ModeloError.builder().causa("No se ha recibido ningún código").build());
	    }

	    if (acceso == null) {
	        log.warn("[ApadrinamientoController][ValidarCodigoPadrino] No se encontró acceso en base de datos para el email: {}", emailOfuscado);
	        return ResponseEntity.status(HttpStatus.NOT_FOUND)
	            .body(ModeloError.builder().causa("No se ha podido identificar el dueño del acceso").build());
	    }

	    if (Duration.between(acceso.getUltimoAcceso(), LocalDateTime.now()).toMinutes() > 30) {
	        log.info("[ApadrinamientoController][ValidarCodigoPadrino] Código expirado para email: {}. Último acceso: {}", emailOfuscado, acceso.getUltimoAcceso());
	        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
	            .body(ModeloError.builder().causa("El código ha expirado").build());
	    }

	    if (!accesoRequest.getCodigo().equals(acceso.getCodigo())) {
	        log.warn("[ApadrinamientoController][ValidarCodigoPadrino] Código incorrecto para email: {}", emailOfuscado);
	        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
	            .body(ModeloError.builder().causa("El código no es válido").build());
	    }

	    String token = null;
	    if (Rol.PADRINO.equals(acceso.getRol())) {
	        token = jwtService.getToken(AccesoUserDetails.builder().acceso(acceso).build());
	        log.info("[ApadrinamientoController][ValidarCodigoPadrino] Código validado correctamente. Token generado para el email: {}", emailOfuscado);
	    } 

	    return ResponseEntity.ok(TokenResponse.builder().token(token).build());
	}


	@PostMapping("/validarEmailYAlias")
	public ResponseEntity<AliasEmailCheck> validarEmailYAlias(@RequestBody AliasEmailCheck request) {
	    String emailOfuscado = logUtilsService.ofuscarEmail(request.getEmail());
	    String alias = request.getAlias();

	    log.info("[ApadrinamientoController][ValidarEmailYAlias] Validando disponibilidad de email y alias. Email: {}, Alias: {}", emailOfuscado, alias);

	    AliasEmailCheck response = AliasEmailCheck.builder().email(null).alias(null).build();

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(request.getEmail());
	    if (padrino != null) {
	        response.setEmail("Ya existe un padrino con ese email");
	        log.info("[ApadrinamientoController][ValidarEmailYAlias] Email ya registrado: {}", emailOfuscado);
	    }

	    boolean invalidAlias = apadrinamientoService.existeAlias(alias);
	    if (invalidAlias) {
	        response.setAlias("Ya existe un padrino con ese alias");
	        log.info("[ApadrinamientoController][ValidarEmailYAlias] Alias ya registrado: {}", alias);
	    }

	    log.info("[ApadrinamientoController][ValidarEmailYAlias] Validación finalizada. Email válido: {}, Alias válido: {}",
	        response.getEmail() == null, response.getAlias() == null);

	    return ResponseEntity.ok(response);
	}


	
	@GetMapping("obtenerApadrinamientosYLogrosPublicos/{padrinoId}")
	public ResponseEntity<Object> obtenerApadrinamientosYLogrosPublicos(@PathVariable Long padrinoId) {
	    log.info("[ApadrinamientoController][ObtenerApadrinamientosYLogrosPublicos] Solicitud recibida para el padrinoId: {}", padrinoId);

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorId(padrinoId);

	    if (padrino == null) {
	        log.warn("[ApadrinamientoController][ObtenerApadrinamientosYLogrosPublicos] No se encontró un padrino con ID: {}", padrinoId);
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_ID_ERROR);
	    }

	    Set<LogroDTO> logros = logroService.obtenerLogrosDTO(padrino);
	    ApadrinamientosYLogrosDTO dto = ApadrinamientosYLogrosDTO.builder()
	        .apadrinamientosPublicos(apadrinamientoService.obtenerApadrinamientosPublicos(padrino))
	        .logros(logros)
	        .build();

	    log.info("[ApadrinamientoController][ObtenerApadrinamientosYLogrosPublicos] Datos de apadrinamientos y logros enviados correctamente para padrinoId: {}", padrinoId);
	    return ResponseEntity.ok(dto);
	}

	
	
	@PostMapping("/loginPadrino")
	public ResponseEntity<Object> loginPadrino(@RequestBody EmailRequest request) {
	    String email = request.getEmail().toLowerCase().trim();
	    String emailOfuscado = logUtilsService.ofuscarEmail(email);

	    log.info("[ApadrinamientoController][LoginPadrino] Inicio de login para email: {}", emailOfuscado);

	    Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(email);
	    if (padrino == null) {
	        log.info("[ApadrinamientoController][LoginPadrino] No se encontró padrino con email: {}", emailOfuscado);
	        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(PADRINO_NO_ENCONTRADO_EMAIL_ERROR);
	    }

	    if (!email.equals(padrino.getEmail())) {
	        log.warn("[ApadrinamientoController][LoginPadrino] El email enviado no coincide exactamente con el email del padrino en DB. Email enviado: {}, Email en DB: {}", emailOfuscado, logUtilsService.ofuscarEmail(padrino.getEmail()));
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(padrino);
	    }

	    Acceso acceso = accesoService.obtenerAccesoPorEmail(email);
	    if (acceso == null) {
	        log.info("[ApadrinamientoController][LoginPadrino] No existía un acceso previo para este email. Se creará uno nuevo.");
	        acceso = Acceso.builder().email(email).rol(Rol.PADRINO).build();
	    }

	    String codigoAcceso = accesoService.generarCodigo();
	    acceso.setCodigo(codigoAcceso);
	    acceso.setUltimoAcceso(LocalDateTime.now());

	    accesoService.enviarEmailAcceso(padrino, acceso);
	    apadrinamientoService.guardarPadrino(padrino);
	    accesoService.guardarAcceso(acceso);

	    log.info("[ApadrinamientoController][LoginPadrino] Código de acceso generado y enviado correctamente para el padrino con email: {}", emailOfuscado);
	    return ResponseEntity.ok(padrino);
	}


	@PostMapping("/confirmarPagoExitoso/{suscripcionId}")
	public ResponseEntity<Object> confirmarPagoExitoso(@PathVariable String suscripcionId) {
	    log.info("[ApadrinamientoController][ConfirmarPagoExitoso] Iniciando confirmación de pago para suscripciónId: {}", suscripcionId);

	    CompletableFuture<Apadrinamiento> futuroApadrinamiento = apadrinamientoEventBusService.waitFor(suscripcionId);

	    try {
	        Apadrinamiento apadrinamiento = futuroApadrinamiento.get(10, TimeUnit.MINUTES);

	        if (apadrinamiento == null) {
	            log.warn("[ApadrinamientoController][ConfirmarPagoExitoso] No se encontró ningún apadrinamiento asociado al suscripciónId: {}", suscripcionId);
	            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ModeloError.builder().causa("No se ha encontrado un apadrinamiento vinculado a ese id").build());
	        }

	        log.info("[ApadrinamientoController][ConfirmarPagoExitoso] Apadrinamiento recibido correctamente. ID: {}, Estado: {}, Email padrino: {}",
	                apadrinamiento.getId(), apadrinamiento.getEstatus(),
	                logUtilsService.ofuscarEmail(apadrinamiento.getPadrino().getEmail()));

	        if ("finalizado".equalsIgnoreCase(apadrinamiento.getEstatus())) {
	            log.info("[ApadrinamientoController][ConfirmarPagoExitoso] El apadrinamiento con ID {} ya estaba finalizado. Se aborta confirmación.", apadrinamiento.getId());
	            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ModeloError.builder().causa("Ese apadrinamiento está finalizado").build());
	        }

	        Acceso acceso = accesoService.obtenerAccesoPorEmail(apadrinamiento.getPadrino().getEmail());
	        String token = "";

	        if (Rol.PADRINO.equals(acceso.getRol())) {
	            token = jwtService.getToken(AccesoUserDetails.builder().acceso(acceso).build());
	        }

	        log.info("[ApadrinamientoController][ConfirmarPagoExitoso] Confirmación de pago completada con éxito para suscripciónId: {}", suscripcionId);
	        return ResponseEntity.ok(TokenResponse.builder().token(token).build());

	    } catch (ExecutionException | TimeoutException e) {
	        log.error("[ApadrinamientoController][ConfirmarPagoExitoso] Error en la espera del apadrinamiento para la suscripciónId {}: {}", suscripcionId, e.getMessage(), e);
	        return ResponseEntity.status(500).body(ModeloError.builder().causa(ERROR_CREAR_SUSCRIPCION + e.getMessage()).build());

	    } catch (InterruptedException e) {
	        log.error("[ApadrinamientoController][ConfirmarPagoExitoso] Interrupción en la espera del apadrinamiento para la suscripciónId {}: {}", suscripcionId, e.getMessage(), e);
	        Thread.currentThread().interrupt();
	        return ResponseEntity.status(500).body(ModeloError.builder().causa(ERROR_CREAR_SUSCRIPCION + e.getMessage()).build());
	    }
	}


}
