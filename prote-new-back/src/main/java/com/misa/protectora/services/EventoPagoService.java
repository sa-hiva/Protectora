package com.misa.protectora.services;

import java.util.List;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.models.EventoPagoDTO;

public interface EventoPagoService {

	default EventoPago registrarEvento(EventoPago evento) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	EventoPago buscarPagoPorSuscripcionIdYEstadoPago(String suscripcionId, EstadoPago estadoPago);

	List<EventoPagoDTO> obtenerPagosDeSuscripcion(String suscripcionId);

	List<EventoPagoDTO> obtenerPagosDePadrino(String email);

}
