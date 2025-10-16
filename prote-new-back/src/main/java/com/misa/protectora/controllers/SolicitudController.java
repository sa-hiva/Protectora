package com.misa.protectora.controllers;

import java.io.IOException;
import java.util.concurrent.CompletableFuture;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.entities.Solicitud;
import com.misa.protectora.services.EmailService;
import com.misa.protectora.services.LogUtilsService;
import com.misa.protectora.services.PDFService;
import com.misa.protectora.services.SolicitudService;

import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/public/adopcion")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class SolicitudController {

	private final SolicitudService solicitudService;
	
	private final EmailService emailService;

	private final PDFService pdfService;
	
	private final LogUtilsService logUtilsService;
	

	@PostMapping("/solicitar")
	public ResponseEntity<Object> registrarSolicitud(@Valid @RequestBody Solicitud solicitud,
	                                                 BindingResult bindingResult) {
	    log.info("[SolicitudController] Se ha recibido una nueva solicitud de adopción.");

	    if (bindingResult.hasErrors() && !bindingResult.hasFieldErrors("id")
	            && !bindingResult.hasFieldErrors("numeroSolicitud")) {
	        String errorMessage = "Error en la validación: " + bindingResult.getAllErrors().get(0).getDefaultMessage();
	        log.info("[SolicitudController] Error de validación en solicitud recibida: {}", errorMessage);
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorMessage);
	    }

	    solicitud.setNumeroSolicitud(solicitudService.generarNumeroSolicitud());
	    Solicitud solicitudGuardada = solicitudService.guardarSolicitud(solicitud);

	    CompletableFuture.runAsync(() -> {
	        try {
	            log.info("[SolicitudController] Enviando email de registro de solicitud ID={}, Número={}, Destinatario={}",
	                     solicitudGuardada.getId(), solicitudGuardada.getNumeroSolicitud(), logUtilsService.ofuscarEmail(solicitud.getEmail()));

	            String texto = emailService.cargarPlantillaHtml("emailSolicitud.html");
	            byte[] pdfSolicitud = pdfService.generarPdfDeSolicitud(solicitudGuardada);

	            emailService.enviarEmailConPDF(
	                solicitudGuardada.getEmail(),
	                "Solicitud de Adopción de " + solicitudGuardada.getNombreAnimal(),
	                texto,
	                pdfSolicitud
	            );

	            log.info("[SolicitudController] Email enviado exitosamente para solicitud ID={}, Número={}, Destinatario={}",
                solicitudGuardada.getId(), solicitudGuardada.getNumeroSolicitud(), logUtilsService.ofuscarEmail(solicitud.getEmail()));

	        } catch (IOException e) {
	            log.warn("[SolicitudController] Error generando PDF o cargando plantilla para solicitud ID={}, Número={}, Destinatario={}",
	            		  solicitudGuardada.getId(), solicitudGuardada.getNumeroSolicitud(), logUtilsService.ofuscarEmail(solicitud.getEmail()), e);
	        } catch (MessagingException e) {
	            log.warn("[SolicitudController] Error enviando email para solicitud ID={}, Número={} Destinatario={}",
	            		solicitudGuardada.getId(), solicitudGuardada.getNumeroSolicitud(), logUtilsService.ofuscarEmail(solicitud.getEmail()), e);
	        }
	    });

	    log.info("[SolicitudController] Solicitud de adopción registrada correctamente. ID={}, Número={}",
	             solicitudGuardada.getId(), solicitudGuardada.getNumeroSolicitud());

	    return ResponseEntity.status(HttpStatus.CREATED).body(solicitudGuardada);
	}


}
