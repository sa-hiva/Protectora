package com.misa.protectora.services;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Subscription;

public interface StripeDataManagerService {

	String obtenerSuscripcionIdDelEvent(Event event);

	Long obtenerImporteMensualDesdeSuscripcion(String subscriptionId);

	ApadrinamientoRequest extraerDatosDesdeMetadata(Subscription suscripcion, Long importe);

	void registrarPago(Apadrinamiento apadrinamiento, String suscripcionId, EstadoPago estado, String causa,
			String email);

	void registrarPago(Apadrinamiento apadrinamiento, String suscripcionId, EstadoPago estado, Long importe,
			String causa, String email);

	Apadrinamiento getApadrinamiento(String suscripcionId);

	String getCausaError(PaymentIntent intent);

	String obtenerSuscripcionIdDelIntent(PaymentIntent intent);

	String obtenerCustomerIdDelIntent(PaymentIntent intent);

}
