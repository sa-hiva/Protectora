package com.misa.protectora.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.mappers.EventoPagoMapper;
import com.misa.protectora.models.EventoPagoDTO;
import com.misa.protectora.repositories.EventoPagoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
@Slf4j
@Service
@RequiredArgsConstructor
public class EventoPagoServiceImpl implements EventoPagoService {

	private final EventoPagoRepository eventoPagoRepository;
	private final EventoPagoMapper eventoPagoMapper;

	@Override
	public EventoPago registrarEvento(EventoPago evento) {
		log.info("[EventoPagoService][registrarEvento] Registrando evento de pago para suscripciónId: {}", evento.getSuscripcionId());
		EventoPago savedEvento = eventoPagoRepository.save(evento);
		log.info("[EventoPagoService][registrarEvento] Evento registrado con ID: {}", savedEvento.getId());
		return savedEvento;
	}

	@Override
	public EventoPago buscarPagoPorSuscripcionIdYEstadoPago(String suscripcionId, EstadoPago estadoPago) {
		log.info("[EventoPagoService][buscarPagoPorSuscripcionIdYEstadoPago] Buscando pago para suscripciónId: {} con estado: {}", suscripcionId, estadoPago);
		EventoPago evento = eventoPagoRepository.findBySuscripcionIdAndEstadoPago(suscripcionId, estadoPago);
		if (evento == null) {
			log.info("[EventoPagoService][buscarPagoPorSuscripcionIdYEstadoPago] No se encontró evento de pago para suscripciónId: {} con estado: {}", suscripcionId, estadoPago);
		} else {
			log.info("[EventoPagoService][buscarPagoPorSuscripcionIdYEstadoPago] Evento encontrado con ID: {}", evento.getId());
		}
		return evento;
	}

	@Override
	public List<EventoPagoDTO> obtenerPagosDeSuscripcion(String suscripcionId) {
		log.info("[EventoPagoService][obtenerPagosDeSuscripcion] Obteniendo pagos para suscripciónId: {}", suscripcionId);
		List<EventoPago> pagos = eventoPagoRepository.findAllBySuscripcionId(suscripcionId);
		log.info("[EventoPagoService][obtenerPagosDeSuscripcion] Encontrados {} pagos", pagos.size());
		return pagos.stream().map(eventoPagoMapper::toDto).toList();
	}
	
	@Override
	public List<EventoPagoDTO> obtenerPagosDePadrino(String email) {
		log.info("[EventoPagoService][obtenerPagosDePadrino] Obteniendo pagos para padrino con email: {}", email);
		List<EventoPago> pagos = eventoPagoRepository.findAllByEmail(email);
		log.info("[EventoPagoService][obtenerPagosDePadrino] Encontrados {} pagos", pagos.size());
		return pagos.stream().map(eventoPagoMapper::toDto).toList();
	}
}
