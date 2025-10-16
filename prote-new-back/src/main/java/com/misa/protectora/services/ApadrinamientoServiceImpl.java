package com.misa.protectora.services;

import java.io.IOException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misa.protectora.configuration.Rol;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Animal;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.mappers.ApadrinamientoMapper;
import com.misa.protectora.models.ApadrinamientoPublicoDTO;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.misa.protectora.models.PerfilPadrinoRequest;
import com.misa.protectora.models.StatsApadrinamiento;
import com.misa.protectora.repositories.AccesoRepository;
import com.misa.protectora.repositories.AnimalRepository;
import com.misa.protectora.repositories.ApadrinamientoRepository;
import com.misa.protectora.repositories.PadrinoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApadrinamientoServiceImpl implements ApadrinamientoService {

	private final PadrinoRepository padrinoRepository;

	private final ApadrinamientoRepository apadrinamientoRepository;

	private final AccesoRepository accesoRepository;

	private final AnimalRepository animalRepository;

	private final EmailService emailService;

	private final ApadrinamientoMapper apadrinamientoMapper;

	private static final String MAX_INTENTOS = "4";
	private static final String DIAS_LIMITE = "14";
	private static final String ENLACE_PERFIL = "enlace_perfil";
	private static final String ESTATUS_APADRINAMIENTO_FINALIZADO = "finalizado";

	@Override
	public Padrino buscarPadrinoPorEmail(String email) {
		return padrinoRepository.findByEmail(email);
	}

	@Override
	public Boolean existeAlias(String alias) {
		return padrinoRepository.existsByAlias(alias);
	}

	@Override
	public Padrino buscarPadrinoPorId(Long id) {
		return padrinoRepository.findById(id).orElse(null);
	}

	@Override
	public Padrino crearPadrino(ApadrinamientoRequest request, Acceso acceso) {
		return Padrino.builder().nombre(request.getNombre()).apellidos(request.getApellidos())
				.email(request.getEmail().toLowerCase().trim()).avatar(request.getAvatar()).alias(request.getAlias())
				.build();
	}

	@Override
	public Padrino guardarPadrino(Padrino padrino) {
		return padrinoRepository.save(padrino);
	}

	@Override
	public Apadrinamiento guardarApadrinamiento(Apadrinamiento apadrinamiento) {
		return apadrinamientoRepository.save(apadrinamiento);
	}

	@Override
	public Apadrinamiento buscarApadrinamientoPorSuscripcionId(String suscripcionId) {
		return apadrinamientoRepository.findBySuscripcionId(suscripcionId);
	}

	@Override
	public Apadrinamiento crearApadrinamiento(ApadrinamientoRequest request, Padrino padrino, String suscripcionId) {
		log.info(
				"[ApadrinamientoService][CrearApadrinamiento] Iniciando creación de apadrinamiento para padrino ID: {} y animal ID: {}",
				padrino.getId(), request.getAnimalId());

		Animal animal = animalRepository.findById(request.getAnimalId()).orElse(null);
		if (animal == null) {
			log.error(
					"[ApadrinamientoService][CrearApadrinamiento] No se pudo crear el apadrinamiento. Animal no encontrado. Padrino ID: {}, Animal ID: {}",
					padrino.getId(), request.getAnimalId());
			throw new ServiceException("No se encontró el animal con id: " + request.getAnimalId());
		}

		Apadrinamiento apadrinamiento = Apadrinamiento.builder().animal(animal).padrino(padrino)
				.suscripcionId(suscripcionId).importe(request.getImporte())
				.fotoAnimal(animal.getFotoPrincipal().getSrc()).build();

		log.info(
				"[ApadrinamientoService][CrearApadrinamiento] Apadrinamiento creado exitosamente para padrino ID: {} con suscripción ID: {}",
				padrino.getId(), suscripcionId);
		return apadrinamiento;
	}

	@Override
	public CompletableFuture<Void> enviarEmailApadrinamiento(Apadrinamiento apadrinamiento, String accion) {
		return CompletableFuture.runAsync(() -> {
			Animal animal = animalRepository.findById(apadrinamiento.getAnimal().getId()).orElse(null);

			if (animal == null) {
				log.warn(
						"[ApadrinamientoService][EnviarEmailApadrinamiento] No se encontró el animal con ID: {} para el apadrinamiento ID: {}",
						apadrinamiento.getAnimal().getId(), apadrinamiento.getId());
				return;
			}

			try {
				Map<String, String> datos = new HashMap<>();
				datos.put("nombre", apadrinamiento.getPadrino().getNombre());
				datos.put("animal", animal.getNombre());
				datos.put("importe", apadrinamiento.getImporte().toString());
				datos.put("identificador", apadrinamiento.getSuscripcionId());
				datos.put("maxIntentos", MAX_INTENTOS);
				datos.put("diasLimite", DIAS_LIMITE);
				datos.put("enlacePerfil", ENLACE_PERFIL);

				String texto;
				String asunto;
				String asuntoCancelacion = "Cancelación del apadrinamiento de " + animal.getNombre();

				log.info(
						"[ApadrinamientoService][EnviarEmailApadrinamiento] Preparando email para acción '{}' del apadrinamiento ID: {}",
						accion, apadrinamiento.getId());

				switch (accion.toLowerCase()) {
				case "crear":
					texto = emailService.cargarPlantillaHtmlConDatos("emailApadrinamiento.html", datos);
					asunto = "Confirmación de apadrinamiento de " + animal.getNombre();
					break;
				case "modificar":
					texto = emailService.cargarPlantillaHtmlConDatos("emailModificacionApadrinamiento.html", datos);
					asunto = "Modificación de tu apadrinamiento de " + animal.getNombre();
					break;
				case "cancelar":
					texto = emailService.cargarPlantillaHtmlConDatos("emailCancelacionApadrinamiento.html", datos);
					asunto = asuntoCancelacion;
					break;
				case "cancelaradmin":
					texto = emailService.cargarPlantillaHtmlConDatos("emailCancelacionApadrinamientoAdmin.html", datos);
					asunto = asuntoCancelacion;
					break;
				case "avisarimpago":
					texto = emailService.cargarPlantillaHtmlConDatos("emailAvisoImpago.html", datos);
					asunto = "Acción requerida para su apadrinamiento de " + animal.getNombre();
					log.warn(
							"[ApadrinamientoService][EnviarEmailApadrinamiento] Enviando aviso de impago a padrino ID: {}, apadrinamiento ID: {}",
							apadrinamiento.getPadrino().getId(), apadrinamiento.getId());
					break;
				case "cancelarimpago":
					texto = emailService.cargarPlantillaHtmlConDatos("emailCancelacionImpago.html", datos);
					asunto = "Cancelación de apadrinamiento de " + animal.getNombre();
					log.warn(
							"[ApadrinamientoService][EnviarEmailApadrinamiento] Enviando cancelación por impago a padrino ID: {}, apadrinamiento ID: {}",
							apadrinamiento.getPadrino().getId(), apadrinamiento.getId());
					break;
				default:
					log.warn(
							"[ApadrinamientoService][EnviarEmailApadrinamiento] Acción no reconocida '{}' para apadrinamiento ID: {}",
							accion, apadrinamiento.getId());
					return;
				}

				emailService.enviarEmail(apadrinamiento.getPadrino().getEmail(), asunto, texto);

				log.info(
						"[ApadrinamientoService][EnviarEmailApadrinamiento] Email enviado exitosamente a {} para apadrinamiento ID: {} con acción '{}'",
						apadrinamiento.getPadrino().getEmail(), apadrinamiento.getId(), accion);

			} catch (IOException e) {
				log.error(
						"[ApadrinamientoService][EnviarEmailApadrinamiento] Error creando texto del email para padrino ID: {}, apadrinamiento ID: {}, acción: {}. Mensaje: {}",
						apadrinamiento.getPadrino().getId(), apadrinamiento.getId(), accion, e.getMessage(), e);
			}
		});
	}

	@Override
	public void cancelarApadrinamiento(String suscripcionId) {
		log.info(
				"[ApadrinamientoService][CancelarApadrinamiento] Se va a cancelar el apadrinamiento con Suscripcion ID: {}",
				suscripcionId);
		Apadrinamiento apadrinamiento = apadrinamientoRepository.findBySuscripcionId(suscripcionId);
		if (apadrinamiento == null) {
			log.warn(
					"[ApadrinamientoService][CancelarApadrinamiento] Al intentar cancelar el apadrinamiento con suscripcionId {}, no se encontró ningún apadrinamiento vinculado a esa id",
					suscripcionId);
			return;
		}
		apadrinamiento.setFechaFin(LocalDate.now());
		apadrinamiento.setEstatus(ESTATUS_APADRINAMIENTO_FINALIZADO);
		try {
			apadrinamientoRepository.save(apadrinamiento);
			log.info(
					"[ApadrinamientoService][CancelarApadrinamiento] Se canceló el apadrinamiento vinculado a la suscripcionId: {}",
					suscripcionId);
		} catch (Exception e) {
			log.error(
					"[ApadrinamientoService][CancelarApadrinamiento] Error al guardar la cancelación del apadrinamiento con suscripcionId: {}. Error: {}",
					suscripcionId, e.getMessage(), e);
		}

	}

	@Override
	public void cancelarApadrinamientosPorAprobacion(Long animalId) {

		log.info(
				"[ApadrinamientoService][CancelarPorAprobacion] Iniciando proceso de cancelación de apadrinamientos por adopción para animal con ID: {}",
				animalId);

		Animal animal = animalRepository.findById(animalId).orElse(null);
		if (animal == null) {
			log.error("[ApadrinamientoService][CancelarPorAprobacion] Error: No se encontró el animal con ID: {}",
					animalId);
			return;
		}

		log.debug("[ApadrinamientoService][CancelarPorAprobacion] Animal encontrado: {} (ID: {})", animal.getNombre(),
				animal.getId());

		Set<Apadrinamiento> apadrinamientosActivos = apadrinamientoRepository.findByAnimalAndEstatusNot(animal,
				ESTATUS_APADRINAMIENTO_FINALIZADO);

		if (apadrinamientosActivos.isEmpty()) {
			log.info(
					"[ApadrinamientoService][CancelarPorAprobacion] No hay apadrinamientos activos para el animal con ID: {}",
					animalId);
			return;
		}

		log.info(
				"[ApadrinamientoService][CancelarPorAprobacion] Se encontraron {} apadrinamientos activos para cancelar.",
				apadrinamientosActivos.size());

		for (Apadrinamiento apadrinamiento : apadrinamientosActivos) {
			String emailPadrino = apadrinamiento.getPadrino().getEmail();
			log.info(
					"[ApadrinamientoService][CancelarPorAprobacion] Cancelando apadrinamiento ID: {} (suscripción: {}, padrino: {})",
					apadrinamiento.getId(), apadrinamiento.getSuscripcionId(), emailPadrino);

			cancelarApadrinamiento(apadrinamiento.getSuscripcionId());

			CompletableFuture.runAsync(() -> {
				try {
					Map<String, String> datos = new HashMap<>();
					datos.put("nombre", apadrinamiento.getPadrino().getNombre());
					datos.put("nombreAnimal", animal.getNombre());

					String texto = emailService.cargarPlantillaHtmlConDatos("emailCancelacionPorAdopcion.html", datos);

					emailService.enviarEmail(emailPadrino,
							"¡Buenas noticias! " + animal.getNombre() + " ha sido adoptado 🏡", texto);

					log.debug(
							"[ApadrinamientoService][CancelarPorAprobacion] Email de cancelación enviado correctamente al padrino con email: {}",
							emailPadrino);

				} catch (IOException e) {
					log.error(
							"[ApadrinamientoService][CancelarPorAprobacion] Error al preparar o enviar el email de cancelación para apadrinamiento ID: {} (padrino ID: {}). Error: {}",
							apadrinamiento.getId(), apadrinamiento.getPadrino().getId(), e.getMessage(), e);
				}
			});
		}

		log.info(
				"[ApadrinamientoService][CancelarPorAprobacion] Proceso de cancelación finalizado para animal con ID: {}",
				animalId);
	}

	@Transactional
	@Override
	public Padrino editarDatosPadrino(Long padrinoId, PerfilPadrinoRequest request) {
		log.info("[ApadrinamientoService][EditarDatosPadrino] Iniciando edición de datos para padrino ID: {}",
				padrinoId);

		Padrino padrino = padrinoRepository.findById(padrinoId).orElse(null);
		if (padrino == null) {
			log.warn(
					"[ApadrinamientoService][EditarDatosPadrino] No se encontró el padrino con ID: {}. No se realizaron cambios.",
					padrinoId);
			return null; // En producción dicen que es mejor lanzar excepción (y capturarla con un
							// controller advice).
		}

		log.debug("[ApadrinamientoService][EditarDatosPadrino] Obteniendo acceso actual para email original: {}",
				padrino.getEmail());
		Acceso acceso = accesoRepository.obtenerPorEmail(padrino.getEmail());

		log.debug("[ApadrinamientoService][EditarDatosPadrino] Obteniendo nuevo acceso para nuevo email: {}",
				request.getEmail());
		Acceso accesoNuevo = accesoRepository.obtenerPorEmail(request.getEmail());

		// Actualización de datos del padrino
		padrino.setNombre(request.getNombre());
		padrino.setApellidos(request.getApellidos());
		padrino.setAlias(request.getAlias());
		padrino.setAvatar(request.getAvatar());
		padrino.setEmail(request.getEmail());
		padrino = padrinoRepository.save(padrino);
		log.debug("[ApadrinamientoService][EditarDatosPadrino] Datos del padrino actualizados: ID={}, nuevo email={}",
				padrino.getId(), padrino.getEmail());

		// Actualización de accesos
		if (acceso != null) {
			acceso.setPadrino(null);
			acceso.setRol(Rol.USER);
			log.debug("[ApadrinamientoService][EditarDatosPadrino] Acceso antiguo actualizado a rol USER: {}",
					acceso.getEmail());
		}

		if (accesoNuevo != null) {
			accesoNuevo.setPadrino(padrino);
			accesoNuevo.setRol(Rol.PADRINO);
			accesoRepository.save(accesoNuevo);
			log.debug("[ApadrinamientoService][EditarDatosPadrino] Acceso nuevo vinculado al padrino y rol PADRINO: {}",
					accesoNuevo.getEmail());
		}

		return padrino;
	}

	@Override
	public Set<ApadrinamientoPublicoDTO> obtenerApadrinamientosPublicos(Padrino padrino) {
		Set<Apadrinamiento> apadrinamientos = padrino.getApadrinamientos();
		return apadrinamientos.stream().map(apadrinamientoMapper::toDto).collect(Collectors.toSet());
	}

	@Override
	public Iterable<Padrino> obtenerPadrinos() {
		return padrinoRepository.findAll();
	}

	@Override
	public Padrino obtenerPadrinoPorEmail(String email) {
		return padrinoRepository.findByEmail(email);
	}

	@Override
	public StatsApadrinamiento obtenerStatsApadrinamiento() {
		Set<Apadrinamiento> apadrinamientosActivos = apadrinamientoRepository
				.findAllByEstatusNot(ESTATUS_APADRINAMIENTO_FINALIZADO);

		Long totalImporte = apadrinamientosActivos.stream().mapToLong(Apadrinamiento::getImporte).sum();

		Set<Padrino> padrinosUnicos = apadrinamientosActivos.stream().map(Apadrinamiento::getPadrino)
				.collect(Collectors.toSet());

		Integer totalPadrinos = padrinosUnicos.size();
		return StatsApadrinamiento.builder().totalDinero(totalImporte).totalPadrinos(totalPadrinos).build();
	}

	@Override
	public void eliminarPadrinoPorId(Long id) {
		log.info("[ApadrinamientoService][EliminarPadrino] Iniciando eliminación del padrino con ID: {}", id);

		Padrino padrino = padrinoRepository.findById(id).orElse(null);

		if (padrino == null) {
			log.warn(
					"[ApadrinamientoService][EliminarPadrino] No se encontró padrino con ID: {}. No se realizará ninguna eliminación.",
					id);
			return;
		}

		log.info(
				"[ApadrinamientoService][EliminarPadrino] Finalizando todos los apadrinamientos activos del padrino con ID: {}",
				id);
		padrino.getApadrinamientos().forEach(apadrinamiento -> {
			apadrinamiento.setFechaFin(LocalDate.now());
			apadrinamiento.setEstatus(ESTATUS_APADRINAMIENTO_FINALIZADO);
			apadrinamiento.setPadrino(null);
			apadrinamientoRepository.save(apadrinamiento);
		});

		try {
			padrinoRepository.deleteById(id);
			log.info("[ApadrinamientoService][EliminarPadrino] Padrino con ID: {} eliminado exitosamente.", id);
			Map<String, String> datos = new HashMap<>();
			datos.put("nombre", padrino.getNombre());

			log.info(
					"[ApadrinamientoService][EnviarEmailApadrinamiento] Preparando email para eliminar cuenta de padrino con ID = {}",
					padrino.getId());
			String texto = emailService.cargarPlantillaHtmlConDatos("emailCuentaEliminada.html", datos);

			emailService.enviarEmail(padrino.getEmail(), "Eliminación de cuenta", texto);

			log.info(
					"[ApadrinamientoService][EnviarEmailApadrinamiento] Email de eliminación de cuenta del padrino con ID = {} enviado exitosamente",
					padrino.getId());

		} catch (IOException e) {
			log.error(
					"[ApadrinamientoService][EnviarEmailApadrinamiento] Error creando texto del email de eliminación de cuenta para padrino ID: {}. Mensaje: {}",
					padrino.getId(), e.getMessage(), e);

		} catch (Exception e) {
			log.error("[ApadrinamientoService][EliminarPadrino] Error al eliminar el padrino con ID: {}. Causa: {}", id,
					e.getMessage(), e);
			throw new ServiceException(e);
		}
	}

}