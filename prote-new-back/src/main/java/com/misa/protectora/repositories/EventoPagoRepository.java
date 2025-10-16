package com.misa.protectora.repositories;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.EventoPago;

public interface EventoPagoRepository extends CrudRepository<EventoPago, Long>{
	
	List<EventoPago> findAllBySuscripcionId(String suscripcionId);
	
	EventoPago findBySuscripcionIdAndEstadoPago(String suscripcionId, EstadoPago estadoPago);

	List<EventoPago> findAllByEmail(String email);
}
