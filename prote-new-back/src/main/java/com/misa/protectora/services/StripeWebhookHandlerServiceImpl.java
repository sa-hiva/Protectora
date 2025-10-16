package com.misa.protectora.services;

import java.time.LocalDate;
import java.time.ZoneId;

import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.misa.protectora.models.CredencialPago;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Charge;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Subscription;
import com.stripe.net.ApiResource;
import com.stripe.net.Webhook;
import com.stripe.param.SubscriptionRetrieveParams;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class StripeWebhookHandlerServiceImpl implements StripeWebhookHandlerService {

	private final ApadrinamientoService apadrinamientoService;

	private final AccesoService accesoService;

	private final EventoPagoService eventoPagoService;

	private final EventBusService<CredencialPago> credencialEventBusService;

	private final EventBusService<Apadrinamiento> apadrinamientoEventBusService;

	private final LogroService logroService;

	private final StripeDataManagerService stripeDataManager;

	@Override
	public void handleStripeEvent(String payload, String sigHeader, String endpointSecret)
			throws SignatureVerificationException {
		System.out.println("HOLA");

		Event event = Webhook.constructEvent(payload, sigHeader, endpointSecret);

		switch (event.getType()) {
		case "invoice.payment_succeeded" -> handleInvoicePaymentSucceeded(event);
		case "invoice.payment_failed" -> handleInvoicePaymentFailed(event);
		case "payment_intent.created" -> handlePaymentIntentCreated(event);
		case "payment_intent.processing" -> handlePaymentIntentProcessing();
		case "payment_intent.succeeded" -> handlePaymentIntentSucceeded();
		case "payment_intent.requires_action" -> handlePaymentIntentRequiresAction();
		case "payment_intent.payment_failed" -> handlePaymentIntentFailed(event);
		case "payment_intent.canceled" -> handleEstadoIntentConEstadoFijo(event, EstadoPago.CANCELADO);
		case "payment_intent.requires_payment_method" -> handlePaymentIntentRequiresPaymentMethod(event);
		case "charge.refunded" -> handleRefunded(event);
		case "customer.subscription.updated" -> log.info("[Stripe][Webhook] Subscription updated: ");
		case "customer.subscription.deleted" -> log.info("[Stripe][Webhook] Subscription canceled: ");
		default -> log.info("[Stripe][Webhook] Unhandled event type: " + event.getType());
		}
	}

	// EVENTOS PAYMENT INTENT
	// PAYMENT INTENT CREADO
	private void handlePaymentIntentCreated(Event event) {
		log.info("[Stripe][Webhook][PaymentIntentCreated] Evento recibido: payment_intent.created");

		PaymentIntent intent = getTypedObject(event, PaymentIntent.class);
		if (intent == null) {
			log.warn("[Stripe][Webhook][PaymentIntentCreated] No se pudo deserializar el PaymentIntent del evento.");
			return;
		}

		String suscripcionId = stripeDataManager.obtenerSuscripcionIdDelIntent(intent);
		if (suscripcionId == null) {
			log.warn("[Stripe][Webhook][PaymentIntentCreated] No se pudo obtener la suscripción asociada al PaymentIntent ID: {}", intent.getId());
			return;
		}
		log.info("[Stripe][Webhook][PaymentIntentCreated] Asociando PaymentIntent ID: {} con suscripción ID: {}", intent.getId(), suscripcionId);

		// Extraer el Client Secret
		String clientSecret = intent.getClientSecret();
		if (clientSecret == null || clientSecret.isEmpty()) {
			log.error("[Stripe][Webhook][PaymentIntentCreated] PaymentIntent ID: {} no contiene un clientSecret válido.", intent.getId());
			return;
		}

		log.debug("[Stripe][Webhook][PaymentIntentCreated] ClientSecret recibido para PaymentIntent ID: {} (valor oculto por seguridad)", intent.getId());

		CredencialPago credencial = CredencialPago.builder()
				.customerId(stripeDataManager.obtenerCustomerIdDelIntent(intent)).suscripcionId(suscripcionId)
				.paymentIntentId(intent.getId()).clientSecret(clientSecret).build();

		credencialEventBusService.complete(suscripcionId, credencial);
		log.info("[Stripe][Webhook][PaymentIntentCreated] Credencial completada y almacenada para suscripción ID: {}", suscripcionId);
	}

	// PAYMENT INTENT FALLIDO
	private void handlePaymentIntentFailed(Event event) {
		log.info("[Stripe][Webhook][PaymentIntentFailed] Evento recibido: payment_intent.payment_failed");

		PaymentIntent intent = getTypedObject(event, PaymentIntent.class);
		if (intent == null) {
			log.warn("[Stripe][Webhook][PaymentIntentFailed] No se pudo deserializar el PaymentIntent del evento fallido.");
			return;
		}

		String suscripcionId = stripeDataManager.obtenerSuscripcionIdDelIntent(intent);
		if (suscripcionId == null) {
			log.warn("[Stripe][Webhook][PaymentIntentFailed] No se encontró ID de suscripción para el PaymentIntent ID: {}", intent.getId());
			return;
		}

		try {
			log.debug("[Stripe][Webhook][PaymentIntentFailed] Recuperando suscripción con ID: {}", suscripcionId);
			Subscription suscripcion = Subscription.retrieve(suscripcionId);

			Long importe = stripeDataManager.obtenerImporteMensualDesdeSuscripcion(suscripcionId) / 100L;
			ApadrinamientoRequest request = stripeDataManager.extraerDatosDesdeMetadata(suscripcion, importe);

			EstadoPago estado = EstadoPago.FALLIDO;
			if (intent.getLastPaymentError() != null
					&& "card_declined".equals(intent.getLastPaymentError().getCode())) {
				estado = EstadoPago.RECHAZADO;
				log.info("[Stripe][Webhook][PaymentIntentFailed] Pago rechazado por tarjeta declinada para suscripción ID: {}", suscripcionId);
			} else {
				log.info("[Stripe][Webhook][PaymentIntentFailed] Pago fallido para suscripción ID: {}", suscripcionId);
			}

			Padrino padrino = apadrinamientoService.obtenerPadrinoPorEmail(request.getEmail());
			EventoPago evento = EventoPago.builder().estadoPago(estado)
					.padrinoId(padrino != null ? padrino.getId() : null).email(request.getEmail()).importe(importe)
					.suscripcionId(suscripcionId).causa(stripeDataManager.getCausaError(intent)).build();

			eventoPagoService.registrarEvento(evento);
			log.info("[Stripe][Webhook][PaymentIntentFailed] Evento de pago con estado '{}' registrado para suscripción ID: {}", estado, suscripcionId);

		} catch (StripeException e) {
			log.error("[Stripe][Webhook][PaymentIntentFailed] Error al recuperar la suscripción con ID: {} durante el manejo de un pago fallido. Error: {}",
					suscripcionId, e.getMessage(), e);
		}
	}

	private void handleEstadoIntentConEstadoFijo(Event event, EstadoPago estado) {
		log.info("[Stripe][Webhook][IntentConEstadoFijo] Evento recibido con estado fijo: {} - Tipo: {}", estado, event.getType());

		PaymentIntent intent = getTypedObject(event, PaymentIntent.class);
		if (intent == null) {
			log.warn("[Stripe][Webhook][IntentConEstadoFijo]  No se pudo deserializar el PaymentIntent del evento.");
			return;
		}

		String suscripcionId = intent.getMetadata().get("subscription_id");
		if (suscripcionId == null) {
			log.warn("[Stripe][Webhook][IntentConEstadoFijo]  No se encontró metadata 'subscription_id' en el PaymentIntent ID: {}", intent.getId());
			return;
		}

		Apadrinamiento apadrinamiento = stripeDataManager.getApadrinamiento(suscripcionId);
		if (apadrinamiento == null) {
			log.warn("[Stripe][Webhook][IntentConEstadoFijo] No se encontró apadrinamiento asociado a suscripción ID: {}", suscripcionId);
			return;
		}

		log.info("[Stripe][Webhook][IntentConEstadoFijo]  Registrando pago con estado {} para suscripción ID: {}", estado, suscripcionId);
		stripeDataManager.registrarPago(apadrinamiento, suscripcionId, estado, stripeDataManager.getCausaError(intent),
				apadrinamiento.getPadrino().getEmail());
	}

	private Object handlePaymentIntentSucceeded() {
		log.info("[Stripe][Webhook][PaymentIntentSucceeded]  Evento recibido: payment_intent.succeeded");
		return null;
	}

	private void handlePaymentIntentRequiresPaymentMethod(Event event) {
		log.info("[Stripe][Webhook][PaymentIntentRequiresPaymentMethod] Evento recibido: payment_intent.requires_payment_method");

		PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElse(null);
		if (paymentIntent != null && paymentIntent.getLastPaymentError() != null) {
			String errorCode = paymentIntent.getLastPaymentError().getCode();
			log.warn("[Stripe][Webhook][PaymentIntentRequiresPaymentMethod] El PaymentIntent ID: {} requiere nuevo método de pago. Código de error: {}",
					paymentIntent.getId(), errorCode);
		} else {
			log.warn("[Stripe][Webhook][PaymentIntentRequiresPaymentMethod] El PaymentIntent no contiene error detallado.");
		}

		handleEstadoIntentConEstadoFijo(event, EstadoPago.RECHAZADO);
	}

	private void handlePaymentIntentProcessing() {
		log.info("[Stripe][Webhook][PaymentIntentProcessing] Evento recibido: payment_intent.processing");
	}

	private void handlePaymentIntentRequiresAction() {
		log.info("[Stripe][Webhook][PaymentIntentRequiresAction] Evento recibido: payment_intent.requires_action - Se requiere autenticación adicional.");
	}

	// EVENTOS DE PAGO DE FACTURAS (INVOICES)
	private void handleInvoicePaymentSucceeded(Event event) {
		log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Evento recibido: invoice.payment_succeeded");

		Invoice invoice = getTypedObject(event, Invoice.class);
		if (invoice == null) {
			log.warn("[Stripe][Webhook][InvoicePaymentSucceeded] La invoice en el evento es null. ID del evento: {}", event.getId());
			return;
		}

		String suscripcionId = stripeDataManager.obtenerSuscripcionIdDelEvent(event);
		log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Procesando pago exitoso para suscripción ID: {}",
				suscripcionId);

		Subscription suscripcion = null;
		try {
			suscripcion = Subscription.retrieve(suscripcionId,
					SubscriptionRetrieveParams.builder().addExpand("default_payment_method").build(), null);

			if (suscripcion == null) {
				log.warn("[Stripe][Webhook][InvoicePaymentSucceeded] No se encontró la suscripción ID: {}",
						suscripcionId);
				return;
			}
		} catch (StripeException e) {
			log.error(
					"[Stripe][Webhook][InvoicePaymentSucceeded] Error al recuperar la suscripción desde Stripe. ID: {}, mensaje: {}",
					suscripcionId, e.getMessage(), e);
		}

		Long importe = invoice.getAmountPaid() / 100;
		log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Importe recibido: {} EUR", importe);

		ApadrinamientoRequest request = stripeDataManager.extraerDatosDesdeMetadata(suscripcion, importe);
		Apadrinamiento apadrinamiento = stripeDataManager.getApadrinamiento(suscripcionId);

		if (apadrinamiento == null) {
			log.info(
					"[Stripe][Webhook][InvoicePaymentSucceeded] No se encontró apadrinamiento. Creando uno nuevo para suscripción ID: {}",
					suscripcionId);

			Padrino padrino = apadrinamientoService.buscarPadrinoPorEmail(request.getEmail());
			if (padrino == null) {
				log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Creando nuevo padrino con email: {}",
						request.getEmail());
				Acceso acceso = accesoService.obtenerAccesoPorEmail(request.getEmail());
				padrino = apadrinamientoService.crearPadrino(request, acceso);
				padrino = apadrinamientoService.guardarPadrino(padrino);
				accesoService.vincularPadrinoAcceso(padrino, acceso);

				log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Acceso vinculado correctamente al nuevo padrino.");
			}

			apadrinamiento = apadrinamientoService.crearApadrinamiento(request, padrino, suscripcionId);
			padrino.getApadrinamientos().add(apadrinamiento);
			padrino = apadrinamientoService.guardarPadrino(padrino);
			apadrinamientoEventBusService.complete(suscripcionId, apadrinamiento);
			log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Nuevo apadrinamiento creado para padrino ID: {}",
					padrino.getId());

		} else {
			log.info(
					"[Stripe][Webhook][InvoicePaymentSucceeded] Apadrinamiento ya existente para suscripción ID: {}. Evaluando posibles actualizaciones.",
					suscripcionId);

			boolean hayCambios = !request.getPaymentMethodId().equals(suscripcion.getDefaultPaymentMethod())
					|| !request.getImporte().equals(suscripcion.getItems().getData().get(0).getPrice().getUnitAmount());

			if (hayCambios) {
				log.info(
						"[Stripe][Webhook][InvoicePaymentSucceeded] Se detectaron cambios. Actualizando importe del apadrinamiento.");
				apadrinamiento.setImporte(importe);
			}

			apadrinamiento.setEstatus("activo");
			apadrinamiento = apadrinamientoService.guardarApadrinamiento(apadrinamiento);
			log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Apadrinamiento actualizado.");
		}

		if (apadrinamiento != null) {
			logroService.actualizarLogrosPadrino(apadrinamiento.getPadrino());
			log.info("[Stripe][Webhook][InvoicePaymentSucceeded] Logros actualizados para padrino: {}",
					apadrinamiento.getPadrino().getEmail());

			stripeDataManager.registrarPago(apadrinamiento, suscripcionId, EstadoPago.EXITOSO, importe, "",
					apadrinamiento.getPadrino().getEmail());

			log.info(
					"[Stripe][Webhook][InvoicePaymentSucceeded] Registro de pago exitoso completado para suscripción ID: {}",
					suscripcionId);
		} else {
			log.error(
					"[Stripe][Webhook][InvoicePaymentSucceeded] Apadrinamiento aún es null tras intentar crearlo o actualizarlo.");
		}
	}

	private void handleInvoicePaymentFailed(Event event) {
		log.info("[Stripe][Webhook][InvoicePaymentFailed] Evento 'invoice.payment_failed' recibido");

		Invoice invoice = getTypedObject(event, Invoice.class);

		if (invoice == null) {
			log.warn(
					"[Stripe][Webhook][InvoicePaymentFailed] Invoice es null. No se puede continuar con el manejo del evento.");
			return;
		}

		String suscripcionId = stripeDataManager.obtenerSuscripcionIdDelEvent(event);
		if (suscripcionId == null || suscripcionId.isBlank()) {
			log.warn(
					"[Stripe][Webhook][InvoicePaymentFailed] No se pudo obtener un suscripcionId válido desde el evento.");
			return;
		}

		Apadrinamiento apadrinamiento = stripeDataManager.getApadrinamiento(suscripcionId);
		if (apadrinamiento == null) {
			log.warn("[Stripe][Webhook][InvoicePaymentFailed] No se encontró un apadrinamiento con la suscripción: {}",
					suscripcionId);
			return;
		}

		Long attemptCount = invoice.getAttemptCount();
		log.info("[Stripe][Webhook][InvoicePaymentFailed] Número de intento de cobro: {}", attemptCount);

		switch (attemptCount.intValue()) {
		case 1, 2, 3 -> {
			log.info(
					"[Stripe][Webhook][InvoicePaymentFailed] Primeros intentos de cobro fallido. Enviando aviso al padrino.");
			apadrinamientoService.enviarEmailApadrinamiento(apadrinamiento, "avisarImpago");
			apadrinamiento.setEstatus("pendiente");
			apadrinamientoService.guardarApadrinamiento(apadrinamiento);
		}
		case 4 -> {
			log.info("[Stripe][Webhook][InvoicePaymentFailed] Cuarto intento fallido. Cancelando apadrinamiento.");
			apadrinamientoService.enviarEmailApadrinamiento(apadrinamiento, "cancelarImpago");
			apadrinamiento.setEstatus("finalizado");
			apadrinamiento.setFechaFin(LocalDate.now(ZoneId.of("Europe/Madrid")));
			apadrinamientoService.guardarApadrinamiento(apadrinamiento);
		}
		default ->
			log.info("[Stripe][Webhook][InvoicePaymentFailed] Intento número {} sin acción definida.", attemptCount);
		}

		log.info("[Stripe][Webhook][InvoicePaymentFailed] Registrando evento de pago fallido para la suscripción: {}",
				suscripcionId);
		stripeDataManager.registrarPago(apadrinamiento, suscripcionId, EstadoPago.FALLIDO,
				"Fallo en cobro de suscripción recurrente, en el intento número " + attemptCount,
				apadrinamiento.getPadrino().getEmail());
	}

	// EVENTO REFUND (DEVOLUCIONES)
	// EVENTO REFUND (DEVOLUCIONES)
	private void handleRefunded(Event event) {
		log.info("[Stripe][Webhook][Refunded] Evento recibido: charge.refunded");

		Charge charge = getTypedObject(event, Charge.class);
		if (charge == null) {
			log.warn("[Stripe][Webhook][Refunded] El objeto Charge en el evento es null. ID del evento: {}", event.getId());
			return;
		}

		String suscripcionId = charge.getMetadata().get("subscription_id");
		log.info("[Stripe][Webhook][Refunded] Procesando reembolso para suscripción ID: {}", suscripcionId);

		if (suscripcionId == null || suscripcionId.isBlank()) {
			log.warn("[Stripe][Webhook][Refunded] La suscripción ID es null o vacía en el metadata del Charge.");
			return;
		}

		Apadrinamiento apadrinamiento = stripeDataManager.getApadrinamiento(suscripcionId);
		if (apadrinamiento == null) {
			log.warn("[Stripe][Webhook][Refunded] No se encontró apadrinamiento para suscripción ID: {}", suscripcionId);
			return;
		}

		log.info("[Stripe][Webhook][Refunded] Registrando pago CANCELADO (reembolso) para padrino: {}, importe: -{}", apadrinamiento.getPadrino().getEmail(), apadrinamiento.getImporte());

		stripeDataManager.registrarPago(
			apadrinamiento,
			suscripcionId,
			EstadoPago.CANCELADO,
			-apadrinamiento.getImporte(),
			"",
			apadrinamiento.getPadrino().getEmail()
		);

		log.info("[Stripe][Webhook][Refunded] Registro de reembolso completado para suscripción ID: {}", suscripcionId);
	}


	private <T extends ApiResource> T getTypedObject(Event event, Class<T> clase) {
		log.debug("[Stripe][Webhook] Extrayendo objeto de tipo {} del evento.", clase.getSimpleName());
		return event.getDataObjectDeserializer().getObject().filter(clase::isInstance).map(clase::cast).orElse(null);
	}

}
