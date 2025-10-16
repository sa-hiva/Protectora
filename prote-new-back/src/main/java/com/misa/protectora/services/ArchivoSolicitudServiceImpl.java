package com.misa.protectora.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.misa.protectora.entities.ArchivoSolicitud;
import com.misa.protectora.repositories.ArchivoSolicitudRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ArchivoSolicitudServiceImpl implements ArchivoSolicitudService {
	
	private final ArchivoSolicitudRepository archivoSolicitudRepository;
	private final LogUtilsService logUtilsService;
	
	@Override
	public Boolean animalDenegadoAntes(String email, Long idAnimal) {
		log.info("[ArchivoSolicitudService][AnimalDenegadoAntes] Comprobando si el solicitante con email ={}  ya fue denegado para el animal con ID ={} previamente", logUtilsService.ofuscarEmail(email), idAnimal);
		return archivoSolicitudRepository.existsByEmailAndIdAnimalAndResolucion(email, idAnimal, "denegada");
	}
	
	@Override
	public Boolean adoptadoAntes(String email) {
		log.info("[ArchivoSolicitudService][AdoptadoAntes] Comprobando si el solicitante con email = {} ha adoptado con nosotros antes", logUtilsService.ofuscarEmail(email));
		return archivoSolicitudRepository.existsByEmailAndResolucion(email, "aprobada");
	}
	
	@Override
	public List<ArchivoSolicitud> obtenerAdopcionesPasadas(){
		return archivoSolicitudRepository.findAllByResolucion("aprobada");
	}

}
