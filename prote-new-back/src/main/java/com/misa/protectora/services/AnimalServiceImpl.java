package com.misa.protectora.services;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import org.springframework.stereotype.Service;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.mappers.AnimalMapper;
import com.misa.protectora.models.AnimalDTO;
import com.misa.protectora.models.ModeloFichaAnimal;
import com.misa.protectora.repositories.AnimalRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnimalServiceImpl implements AnimalService {

	private final AnimalRepository animalRepository;

	private final ImageService imageService;

	private final AnimalMapper animalMapper;

	private static final Integer DIAS_MARGEN_ADOPCION = 15;

	@Override
	public Iterable<Animal> obtenerTodos() {
		return animalRepository.getAnimalesVisiblesConTodo();
	}

	@Override
	public Set<AnimalDTO> obtenerAnimalesPublicos() {
		Iterable<Animal> animalesOriginales = animalRepository.getAnimalesVisiblesConTodo();
		Set<Animal> animales = new HashSet<>();
		for (Animal animal : animalesOriginales) {
			animal.setApadrinamientos(animal.getApadrinamientos().stream().filter(ap -> ap.getPadrino() != null)
					.collect(Collectors.toSet()));
			animales.add(animal);
		}

		return StreamSupport.stream(animales.spliterator(), false).map(animalMapper::toDto).collect(Collectors.toSet());
	}

	@Override
	public Animal obtenerporId(Long id) {
		return animalRepository.findByIdAndVisibleIsTrue(id);
	}

	@Override
	public Animal guardarAnimal(Animal animal) {
		return animalRepository.save(animal);
	}

	@Override
	public Animal registrarAnimal(ModeloFichaAnimal fichaAnimal) {

		Animal animal = Animal.builder().nombre(fichaAnimal.getNombre()).especie(fichaAnimal.getEspecie())
				.raza(fichaAnimal.getRaza()).size(fichaAnimal.getSize()).descripcion(fichaAnimal.getDescripcion())
				.sexo(fichaAnimal.getSexo()).esterilizado(fichaAnimal.getEsterilizado())
				.fechaNacimiento(fichaAnimal.getFechaNacimiento()).fechaEntrada(fichaAnimal.getFechaEntrada())
				.actividad(fichaAnimal.getActividad()).necesitaPadrinos(fichaAnimal.getNecesitaPadrinos())
				.necesitaFamilia(fichaAnimal.getNecesitaFamilia())
				.necesidadesEspeciales(fichaAnimal.getNecesidadesEspeciales())
				.necesidadesEspecialesTexto(fichaAnimal.getNecesidadesEspecialesTexto())
				.licencia(fichaAnimal.getLicencia()).news(new HashSet<>()).apadrinamientos(new HashSet<>()).build();

		Animal nuevoAnimal = guardarAnimal(animal);
		log.info("[AnimalService][RegistrarAnimal] Animal registrado: ID={}, Nombre='{}', Especie='{}'",
				nuevoAnimal.getId(), nuevoAnimal.getNombre(), nuevoAnimal.getEspecie());
		return nuevoAnimal;

	}

	@Override
	public void retirarAnimal(Long id) {
		Animal animal = animalRepository.findById(id).orElse(null);

		if (animal == null) {
			log.warn("[AnimalService][RetirarAnimal] No se encontró ningún animal con ID={}", id);
			return;
		}

		log.info("[AnimalService][RetirarAnimal] Retirando animal con ID={}", id);

		animal.setVisible(false);

		Set<String> fotos = new HashSet<>();
		fotos.add(animal.getFotoPrincipal().getSrc());

		imageService.prepararDirectorio(id, fotos);
		log.info("[AnimalService][RetirarAnimal] Se eliminaron imágenes no principales para el animal ID={}", id);

		animal.setFotos(new HashSet<>());
		guardarAnimal(animal);

		log.info("[AnimalService][RetirarAnimal] Animal con ID={} marcado como no visible y actualizado correctamente.",
				id);

	}

	@Override
	public void retirarAnimalesAdoptados() {
		log.info("[AnimalService][RetirarAnimalesAdoptados] Iniciando retirada de animales adoptados antes de {}",
				LocalDate.now().minusDays(DIAS_MARGEN_ADOPCION));
		List<Animal> animalesAdoptados = animalRepository
				.findByFechaAdopcionBefore(LocalDate.now().minusDays(DIAS_MARGEN_ADOPCION));

		int retirados = 0;
		for (Animal animal : animalesAdoptados) {
			boolean visible = animal.getVisible();
			if (visible) {
				log.info("[AnimalService][RetirarAnimalesAdoptados] Se va a retirar el animal con id: {}",
						animal.getId());
				retirarAnimal(animal.getId());
				retirados++;
			}
		}
		log.info(
				"[AnimalService][RetirarAnimalesAdoptados] Finalizada la retirada. Total candidatos: {}, retirados: {}",
				animalesAdoptados.size(), retirados);

	}

}
