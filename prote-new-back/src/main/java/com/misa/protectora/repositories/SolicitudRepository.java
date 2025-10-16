package com.misa.protectora.repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.entities.Solicitud;

public interface SolicitudRepository extends CrudRepository<Solicitud, Long> {
	
	@Query("SELECT MAX(s.numeroSolicitud) FROM Solicitud s")
    String getUltimoNumeroSolicitud();

	Solicitud findByNumeroSolicitud(String solicitud);
	
	List<Solicitud> findByFechaResolucionBefore(LocalDate fechaLimite);

}
