package com.misa.protectora.services;

import java.io.IOException;
import java.time.LocalDate;
import java.time.Period;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.ListaLogrosTitulos;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.Logro;
import com.misa.protectora.entities.LogroPadrino;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.mappers.LogroMapper;
import com.misa.protectora.models.LogroDTO;
import com.misa.protectora.repositories.ApadrinamientoRepository;
import com.misa.protectora.repositories.LogroPadrinoRepository;
import com.misa.protectora.repositories.LogroRepository;
import com.misa.protectora.repositories.PadrinoRepository;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class LogroServiceImpl implements LogroService {

	private final LogroPadrinoRepository logroPadrinoRepository;

	private final LogroRepository logroRepository;

	private final PadrinoRepository padrinoRepository;

	private final ApadrinamientoRepository apadrinamientoRepository;

	private final LogroMapper logroMapper;

	private final EmailService emailService;

	private static final String URL_PERFIL = "https://localhost:4200/padrinos";

	public static final Long LOGRO_HOLMES = 27L;
	
	private List<Logro> todosLogros;
	
	private static final String FINALIZADO = "finalizado";

	@PostConstruct
	public void init() {
		this.todosLogros = logroRepository.findAll();
	}

	@Override
	public Set<LogroDTO> obtenerLogrosDTO(Padrino padrino) {
		Set<LogroPadrino> logros = padrino.getLogros();
		log.debug("Obtenidos {} logros para padrino con ID {}", logros.size(), padrino.getId());
		return logroMapper.toDtoSet(logros);
	}

	@Override
	public LogroPadrino guardarLogro(LogroPadrino logroPadrino) {
		log.info("Guardado logro con ID {} para padrino {}", logroPadrino.getLogro().getId(), logroPadrino.getPadrino().getId());
		return logroPadrinoRepository.save(logroPadrino);
	}

	@Override
	public Padrino actualizarLogrosPadrino(Padrino padrino) {

		int logrosInicio = padrino.getLogros().size();

		calcularLogrosTiempo(padrino);
		calcularLogrosAportacion(padrino);
		calcularLogrosPorEspecie(padrino);

		int logrosFin = padrino.getLogros().size();

		int nuevosLogros = logrosFin - logrosInicio;
		if (nuevosLogros > 0) {
		    log.info("Asignados {} nuevos logros al padrino con ID {}", nuevosLogros, padrino.getId());
		    enviarEmailLogros(padrino);

		}

		log.debug("Actualizados logros del padrino con ID {}. Total de logros: {}", padrino.getId(), logrosFin);
		actualizarTituloPadrino(padrino);
		return padrinoRepository.save(padrino);

	}



	private Padrino calcularLogrosTiempo(Padrino padrino) {
		Set<Apadrinamiento> apadrinamientos = padrino.getApadrinamientos();

		int totalMeses = apadrinamientos.stream().mapToInt(ap -> {
			LocalDate fin = ap.getFechaFin() != null ? ap.getFechaFin() : LocalDate.now();
			Period p = Period.between(ap.getFechaInicio(), fin);
			return p.getYears() * 12 + p.getMonths();
		}).sum();

		for (Map.Entry<Long, Integer> entry : ListaLogrosTitulos.LOGROS_TIEMPO.entrySet()) {
			if (totalMeses >= entry.getValue()) {
				asignarLogroSiNoExiste(padrino, entry.getKey());
			}
		}
		return padrino;
	}

	private Padrino calcularLogrosAportacion(Padrino padrino) {
		Set<Apadrinamiento> apadrinamientos = padrino.getApadrinamientos();

		long totalDonado = apadrinamientos.stream().mapToLong(ap -> {
			LocalDate fin = ap.getFechaFin() != null ? ap.getFechaFin() : LocalDate.now();
			Period p = Period.between(ap.getFechaInicio(), fin);
			int meses = p.getYears() * 12 + p.getMonths();
			return (meses + 1) * ap.getImporte();
		}).sum();

		for (Map.Entry<Long, Long> entry : ListaLogrosTitulos.LOGROS_APORTACION.entrySet()) {
			if (totalDonado >= entry.getValue()) {
				asignarLogroSiNoExiste(padrino, entry.getKey());
			}
		}
		return padrino;
	}

	private Padrino calcularLogrosPorEspecie(Padrino padrino) {
		Set<Apadrinamiento> apadrinamientos = padrino.getApadrinamientos();

		Set<Long> gatos = apadrinamientos.stream().filter(ap -> ap.getAnimal().getEspecie().equalsIgnoreCase("gato"))
				.map(ap -> ap.getAnimal().getId()).collect(Collectors.toSet());

		Set<Long> perros = apadrinamientos.stream().filter(ap -> ap.getAnimal().getEspecie().equalsIgnoreCase("perro"))
				.map(ap -> ap.getAnimal().getId()).collect(Collectors.toSet());

		for (Map.Entry<Long, Integer> entry : ListaLogrosTitulos.LOGROS_GATO.entrySet()) {
			if (gatos.size() >= entry.getValue()) {
				asignarLogroSiNoExiste(padrino, entry.getKey());
			}
		}

		for (Map.Entry<Long, Integer> entry : ListaLogrosTitulos.LOGROS_PERRO.entrySet()) {
			if (perros.size() >= entry.getValue()) {
				asignarLogroSiNoExiste(padrino, entry.getKey());
			}
		}

		Long perrosActivos = apadrinamientos.stream().filter(ap -> ap.getAnimal().getEspecie().equalsIgnoreCase("perro")
				&& !ap.getEstatus().equalsIgnoreCase(FINALIZADO)).count();
		Long gatosActivos = apadrinamientos.stream().filter(ap -> ap.getAnimal().getEspecie().equalsIgnoreCase("gato")
				&& !ap.getEstatus().equalsIgnoreCase(FINALIZADO)).count();

		if (perrosActivos > 0 && gatosActivos > 0) {
			asignarLogroSiNoExiste(padrino, LOGRO_HOLMES);
		}

		return padrino;
	}

	private void asignarLogroSiNoExiste(Padrino padrino, Long logroId) {
		boolean yaLoTiene = padrino.getLogros().stream().anyMatch(lp -> lp.getLogro().getId().equals(logroId));

		if (!yaLoTiene) {
			LogroPadrino nuevoLogro = LogroPadrino.builder().padrino(padrino).visto(false)
					.fechaObtencion(LocalDate.now()).logro(Logro.builder().id(logroId).build()).build();
			padrino.getLogros().add(nuevoLogro);
			log.info("Asignado logro " + logroId + " al padrino " + padrino.getId());
		}
	}

	private void actualizarTituloPadrino(Padrino padrino) {
		Set<Long> idsLogrosPadrino = padrino.getLogros().stream().map(lp -> lp.getLogro().getId())
				.collect(Collectors.toSet());
		int maxRareza = todosLogros.stream().filter(logro -> idsLogrosPadrino.contains(logro.getId()))
				.map(Logro::getRareza).filter(Objects::nonNull).mapToInt(Integer::intValue).max().orElse(1);

		padrino.setTitulo(ListaLogrosTitulos.TITULOS.get(maxRareza));
	}

	@Override
	public void otorgarLogroFecha(String logro) {
		Long claveLogro = ListaLogrosTitulos.LOGROS_FECHA.get(logro.toLowerCase().trim());
		log.info("[LogroService][OtorgarLogroFecha] Se van a otorgar los logros por evento: {}", logro);
		int logrosAsignados = 0;
		
		if (claveLogro == null) {
			log.warn("[LogroService][OtorgarLogroFecha] Logro no encontrado para el valor: " + logro);
			return;
		}

		Set<Apadrinamiento> apadrinamientosActivos = apadrinamientoRepository.findAllByEstatusNot(FINALIZADO);

		for (Apadrinamiento apadrinamiento : apadrinamientosActivos) {
			Padrino padrino = apadrinamiento.getPadrino();
			int logrosInicio = padrino.getLogros().size();

			asignarLogroSiNoExiste(padrino, claveLogro);
			int logrosFin = padrino.getLogros().size();

			if (logrosFin - logrosInicio > 0) {
				logrosAsignados++;
				enviarEmailLogros(padrino).thenRun(() -> {
		            actualizarTituloPadrino(padrino);
		            padrinoRepository.save(padrino);
		        });
			}

		}
		
		log.info("[LogroService][OtorgarLogroFecha] Logro '{}' otorgado a {} padrinos de {} padrinos activos.", logro,
				logrosAsignados, apadrinamientosActivos.size());
	}
	
	private CompletableFuture<Void> enviarEmailLogros(Padrino padrino) {
		return CompletableFuture.runAsync(() -> {
			String nombrePadrino = padrino.getNombre();
			String emailPadrino = padrino.getEmail();
			try {

				Map<String, String> datos = new HashMap<>();
				datos.put("nombre", nombrePadrino);
				datos.put("url", URL_PERFIL);

				String texto = emailService.cargarPlantillaHtmlConDatos("emailNuevoLogro.html", datos);
				emailService.enviarEmail(emailPadrino, "¡Has obtenido un nuevo logro!", texto);
				log.info("Email de nuevos logros enviado a {}", emailPadrino);
			} catch (IOException e) {
				log.warn("Hubo un error creando el texto del email de logros, y no se le pudo enviar a " + emailPadrino);
				e.printStackTrace();
			}
		});
	}

}
