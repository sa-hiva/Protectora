package com.misa.protectora.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Invoice;
import com.stripe.model.Price;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.PriceCreateParams;
import com.stripe.param.SubscriptionCreateParams;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class StripeServiceImpl implements StripeService {

	@Value("${stripe.product.id}")
	private String productId;

	private final EventoPagoService eventoPagoService;
	
	private final LogUtilsService logUtilsService;

	@Override
	public void pagarSuscripcion(String suscripcionId) {
		log.info("[StripeService][PagarSuscripcion] Iniciando el proceso de pago para la suscripción con ID: {}", suscripcionId);

		Subscription subscription;
		try {
			subscription = Subscription.retrieve(suscripcionId);
			log.debug("[StripeService][PagarSuscripcion] Datos de la suscripción recuperados: {}", subscription);

			if (subscription == null) {
				log.warn("[StripeService][PagarSuscripcion] No se ha podido encontrar la suscripción asociada con ID: {}", suscripcionId);
				return;
			}

			String latestInvoiceId = subscription.getLatestInvoice();
			log.info("[StripeService][PagarSuscripcion] Última factura asociada: {}", latestInvoiceId);

			Invoice invoice = Invoice.retrieve(latestInvoiceId);
			log.debug("[StripeService][PagarSuscripcion] Datos de la factura recuperados: {}", invoice);

			if ("open".equals(invoice.getStatus())) {
				invoice.pay();
				log.info("[StripeService][PagarSuscripcion] Factura {} procesada correctamente.", invoice.getId());
			} else {
				log.info("[StripeService][PagarSuscripcion] Factura {} ya pagada o en estado '{}', no se necesita realizar `invoice.pay()`.",
				         invoice.getId(), invoice.getStatus());
			}

		} catch (StripeException e) {
			log.error("[StripeService][PagarSuscripcion] Error al procesar el pago de la suscripción {}: {}", suscripcionId, e.getMessage(), e);
		}
	}

	@Override
	public String crearSuscripcion(ApadrinamientoRequest request) throws StripeException {
		log.info("[StripeService][crearSuscripcion] Iniciando creación de suscripción");

		String nombreOfuscado = logUtilsService.ofuscarTexto(request.getNombre());
		String apellidosOfuscado = logUtilsService.ofuscarTexto(request.getApellidos());
		String emailOfuscado = logUtilsService.ofuscarEmail(request.getEmail());

		log.debug("[StripeService][crearSuscripcion] Datos ofuscados - Nombre: {} {}, Email: {}", nombreOfuscado, apellidosOfuscado, emailOfuscado);

		// 1. Crear Customer
		log.debug("[StripeService][crearSuscripcion] Creando el cliente");
		Customer customer = Customer.create(
			CustomerCreateParams.builder()
				.setEmail(request.getEmail())
				.setName(request.getNombre() + " " + request.getApellidos())
				.setPaymentMethod(request.getPaymentMethodId())
				.setInvoiceSettings(CustomerCreateParams.InvoiceSettings.builder()
					.setDefaultPaymentMethod(request.getPaymentMethodId())
					.build())
				.build()
		);
		log.info("[StripeService][crearSuscripcion] Cliente creado con ID: {}", customer.getId());

		// 2. Crear Price
		log.debug("[StripeService][crearSuscripcion] Creando precio de {} EUR", request.getImporte());
		Price price = Price.create(
			PriceCreateParams.builder()
				.setUnitAmount(request.getImporte() * 100L)
				.setCurrency("eur")
				.setRecurring(PriceCreateParams.Recurring.builder()
					.setInterval(PriceCreateParams.Recurring.Interval.MONTH)
					.build())
				.setProduct(productId)
				.build()
		);
		log.info("[StripeService][crearSuscripcion] Precio creado con ID: {}", price.getId());

		// 3. Crear Subscription
		log.debug("[StripeService][crearSuscripcion] Creando suscripción para cliente: {}", customer.getId());
		SubscriptionCreateParams params = SubscriptionCreateParams.builder()
			.setCustomer(customer.getId())
			.addItem(SubscriptionCreateParams.Item.builder().setPrice(price.getId()).build())
			.setDefaultPaymentMethod(request.getPaymentMethodId())
			.setPaymentBehavior(SubscriptionCreateParams.PaymentBehavior.DEFAULT_INCOMPLETE)
			.putMetadata("paymentMethodId", request.getPaymentMethodId())
			.putMetadata("animalId", request.getAnimalId().toString())
			.putMetadata("aliasPadrino", request.getAlias())
			.putMetadata("nombrePadrino", request.getNombre())
			.putMetadata("apellidosPadrino", request.getApellidos())
			.putMetadata("email", request.getEmail())
			.putMetadata("avatar", request.getAvatar())
			.addExpand("latest_invoice")
			.build();

		Subscription subscription = Subscription.create(params);
		log.info("[StripeService][crearSuscripcion] Suscripción creada correctamente con ID: {}", subscription.getId());

		// Registrar evento
		log.debug("[StripeService][crearSuscripcion] Registrando evento de pago en base de datos");
		EventoPago evento = EventoPago.builder()
			.suscripcionId(subscription.getId())
			.estadoPago(EstadoPago.PENDIENTE)
			.importe(request.getImporte())
			.email(request.getEmail()) // ⚠ Tal vez guardar pero NO loggear
			.build();

		evento = eventoPagoService.registrarEvento(evento);
		log.info("[StripeService][crearSuscripcion] Evento de pago registrado con ID de suscripción: {}", evento.getSuscripcionId());

		return subscription.getId();
	}


	@Override
	public void cancelarSuscripcionStripe(String subscriptionId) throws StripeException {
		log.info("[StripeService][crearSuscripcion] Se va a cancelar la suscripción de Stripe con ID: {}", subscriptionId);
		Subscription subscription = Subscription.retrieve(subscriptionId);
		subscription.cancel(); // Esto cancela de inmediato
	}
	



}

