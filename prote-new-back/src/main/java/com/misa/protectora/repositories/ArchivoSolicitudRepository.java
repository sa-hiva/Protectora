package com.misa.protectora.repositories;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.entities.ArchivoSolicitud;

public interface ArchivoSolicitudRepository extends CrudRepository<ArchivoSolicitud, Long> {

	ArchivoSolicitud findByNumeroSolicitud(String numeroSolicitud);
	
	Boolean existsByEmailAndIdAnimalAndResolucion(String email, Long idAnimal, String resolucion);

	Boolean existsByEmailAndResolucion(String email, String resolucion);
	
	List<ArchivoSolicitud> findAllByResolucion(String resolucion);

}
