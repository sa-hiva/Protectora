package com.misa.protectora.services;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.entities.ArchivoSolicitud;
import com.misa.protectora.entities.Solicitud;
import com.misa.protectora.mappers.SolicitudMapper;
import com.misa.protectora.repositories.ArchivoSolicitudRepository;
import com.misa.protectora.repositories.SolicitudRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class SolicitudServiceImpl implements SolicitudService {

	
	private static final String DENEGAR = "denegar";

	private static final String APROBAR = "aprobar";

	private final SolicitudRepository solicitudRepository;
	
	private final EmailService emailService;
	
	private final ApadrinamientoService apadrinamientoService;
	
	private final AnimalService animalService;
	
	private final SolicitudMapper solicitudMapper;
	
	private final ArchivoSolicitudRepository archivoSolicitudRepository;
	
	private final LogUtilsService logUtilsService;
	
	private static final Integer DIAS_MARGEN = 30;
	
	

	@Override
	public String generarNumeroSolicitud() {
		String ultimoNumero = solicitudRepository.getUltimoNumeroSolicitud();
		int currentYear = LocalDate.now().getYear();
		int newSequentialNumber = 0;
		
		if(ultimoNumero == null) {
			newSequentialNumber = 1;
		} else {
			String[] parts = ultimoNumero.split("-");
			int lastYear = Integer.parseInt(parts[1]);
			int lastSequentialNumber = Integer.parseInt(parts[2]);
			
			if(lastYear == currentYear) {
				newSequentialNumber = lastSequentialNumber + 1;
			} else {
				newSequentialNumber = 1;
			}
		}
		return String.format("Web-%d-%04d", currentYear, newSequentialNumber);
	}

	@Override
	public Solicitud guardarSolicitud(Solicitud solicitud) {
		return solicitudRepository.save(solicitud);
	}


	@Override
	public void eliminarSolicitudPorId(Long id) {
		log.info("[SolicitudService][EliminarSolicitudPorId] Se va a eliminar la solicitud con ID = {}", id);
		solicitudRepository.deleteById(id);
	}
	
	@Override
	public Iterable<Solicitud> obtenerSolicitudes() {
		return solicitudRepository.findAll();
	}
	
	@Override
	public Solicitud obtenerSolicitudPorId(Long id) {
		return solicitudRepository.findById(id).orElse(null);
	}
	
	@Override
	public Solicitud obtenerSolicitudPorNumeroSolicitud(String numeroSolicitud) {
		return solicitudRepository.findByNumeroSolicitud(numeroSolicitud);
	}
	
	@Override
	@PreAuthorize("hasAuthority('ADMIN')")
	public Solicitud resolverSolicitud(Solicitud solicitud, String accion) {

		log.info("[SolicitudService][ResolverSolicitud] Resolviendo solicitud con ID={}, acción='{}'", solicitud.getId(), accion);

		Animal animal = animalService.obtenerporId(solicitud.getIdAnimal());
		log.debug("[SolicitudService][ResolverSolicitud] Animal asociado a la solicitud: ID={}, Nombre='{}'", animal.getId(), animal.getNombre());

		if (accion.equalsIgnoreCase(DENEGAR)) {
			solicitud.setEstadoSolicitud("denegada");
			solicitud.setFechaResolucion(LocalDate.now());
			log.info("[SolicitudService][ResolverSolicitud] Solicitud ID={} denegada. Enviando notificación.", solicitud.getId());
			enviarEmailResolucion(DENEGAR, solicitud);

		} else if (accion.equalsIgnoreCase(APROBAR)) {
			solicitud.setEstadoSolicitud("aprobada");
			solicitud.setFechaResolucion(LocalDate.now());
			log.info("[SolicitudService][ResolverSolicitud] Solicitud ID={} aprobada. Actualizando datos del animal y enviando notificación.", solicitud.getId());

			enviarEmailResolucion(APROBAR, solicitud);

			animal.setFechaAdopcion(LocalDate.now());
			animalService.guardarAnimal(animal);
			log.debug("[SolicitudService][ResolverSolicitud] Fecha de adopción registrada para animal ID={}", animal.getId());

			apadrinamientoService.cancelarApadrinamientosPorAprobacion(solicitud.getIdAnimal());
			log.debug("[SolicitudService][ResolverSolicitud] Apadrinamientos cancelados para animal ID={}", animal.getId());
		} else {
			log.warn("[SolicitudService][ResolverSolicitud] Acción '{}' no reconocida. No se ha modificado la solicitud ID={}", accion, solicitud.getId());
		}

		log.info("[SolicitudService][ResolverSolicitud] Resolución completada para solicitud ID={}, estado final='{}'", solicitud.getId(), solicitud.getEstadoSolicitud());

		return solicitud;
	}

	
	private CompletableFuture<Void> enviarEmailResolucion(String resolucion, Solicitud solicitud) {
		return CompletableFuture.runAsync(() -> {
			try {
				log.info("[SolicitudService][EnviarEmailResolucion] Preparando envío de email de resolución '{}' para la solicitud nº {}", resolucion, solicitud.getNumeroSolicitud());

				String texto = "";
				if (resolucion.equalsIgnoreCase(DENEGAR)) {
					log.debug("[SolicitudService][EnviarEmailResolucion] Cargando plantilla de denegación");
					texto = emailService.cargarPlantillaHtml("emailDenegacion.html");
				} else if (resolucion.equalsIgnoreCase(APROBAR)) {
					log.debug("[SolicitudService][EnviarEmailResolucion] Cargando plantilla de aprobación");
					texto = emailService.cargarPlantillaHtml("emailAprobacion.html");
				} else {
					log.warn("[SolicitudService][EnviarEmailResolucion] Se recibió una resolución no reconocida: '{}'", resolucion);
				}

				emailService.enviarEmail(solicitud.getEmail(), 
					"Resolución de la solicitud de adopción " + solicitud.getNumeroSolicitud(), texto);

				log.info("[SolicitudService][EnviarEmailResolucion] Email de resolución '{}' enviado correctamente a: {}", resolucion, logUtilsService.ofuscarEmail(solicitud.getEmail()));

			} catch (IOException e) {
				log.error("[SolicitudService][EnviarEmailResolucion] Error enviando el email de resolución '{}' para la solicitud nº {}. Email: {}. Causa: {}", 
					resolucion, solicitud.getNumeroSolicitud(), logUtilsService.ofuscarEmail(solicitud.getEmail()), e.getMessage(), e);
			}
		});
	}

	@Override
	@Transactional
	public void archivarSolicitud(Solicitud solicitud) {

		if (solicitud == null) {
			log.info("[SolicitudService][ArchivarSolicitud] No se recibió ninguna solicitud para archivar.");
			return;
		}
		
		log.info("[SolicitudService][ArchivarSolicitud] Archivando solicitud ID={}, número={}", solicitud.getId(), solicitud.getNumeroSolicitud());

		ArchivoSolicitud archivo = solicitudMapper.toArchivoSolicitud(solicitud);
		archivo = archivoSolicitudRepository.save(archivo);

		if (archivo.getId() == null) {
			log.warn("[SolicitudService][ArchivarSolicitud] No se pudo archivar la solicitud con número: {}", solicitud.getNumeroSolicitud());
			return;
		}

		solicitudRepository.delete(solicitud);
		log.info("[SolicitudService][ArchivarSolicitud] Solicitud con número {} archivada correctamente y eliminada de solicitudes activas.", solicitud.getNumeroSolicitud());
	}

	
	@Override
	public void archivarSolicitudesAntiguas() {
		log.info("[SolicitudService][ArchivarSolicitudesAntiguas] Iniciando proceso de archivado de solicitudes antiguas.");

		List<Solicitud> solicitudes = solicitudRepository.findByFechaResolucionBefore(LocalDate.now().minusDays(DIAS_MARGEN));
		log.info("[SolicitudService][ArchivarSolicitudesAntiguas] Se encontraron {} solicitudes para archivar.", solicitudes.size());

		for (Solicitud solicitud : solicitudes) {
			archivarSolicitud(solicitud);
		}

		log.info("[SolicitudService][ArchivarSolicitudesAntiguas] Proceso de archivado completado.");
	}

	

}
