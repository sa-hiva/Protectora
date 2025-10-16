package com.misa.protectora.services;

import java.util.List;

import com.misa.protectora.entities.ArchivoSolicitud;

public interface ArchivoSolicitudService {

	Boolean animalDenegadoAntes(String email, Long idAnimal);

	Boolean adoptadoAntes(String email);

	List<ArchivoSolicitud> obtenerAdopcionesPasadas();
	
	


}
