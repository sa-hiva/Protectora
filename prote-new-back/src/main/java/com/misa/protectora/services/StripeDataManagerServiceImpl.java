package com.misa.protectora.services;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.misa.protectora.configuration.EstadoPago;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Price;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.param.SubscriptionListParams;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class StripeDataManagerServiceImpl implements StripeDataManagerService {

	private final ApadrinamientoService apadrinamientoService;

	private final EventoPagoService eventoPagoService;

	private final ObjectMapper objectMapper;

	 @Override
	    public String obtenerSuscripcionIdDelIntent(PaymentIntent intent) {
	        if (intent == null) {
	            log.warn("[Stripe][DataManager][ObtenerSuscripcionDeIntent] Se está intentando obtener la suscripción del PaymentIntent, pero el PaymentIntent es null.");
	            return null;
	        }

	        String customerId = obtenerCustomerIdDelIntent(intent);

	        if (customerId == null || customerId.isEmpty()) {
	            log.warn("[Stripe][DataManager][ObtenerSuscripcionDeIntent] customerId obtenido del PaymentIntent es nulo o vacío.");
	            return null;
	        }

	        log.info("[Stripe][DataManager][ObtenerSuscripcionDeIntent] Buscando suscripciones para el cliente: {}", customerId);

	        Subscription latestSubscription = null;
	        try {
	            List<Subscription> subscriptions = Subscription
	                    .list(SubscriptionListParams.builder().setCustomer(customerId).setLimit(1L).build()).getData();

	            log.info("[Stripe][DataManager][ObtenerSuscripcionDeIntent] Cantidad de suscripciones encontradas: {}", subscriptions.size());

	            if (!subscriptions.isEmpty()) {
	                latestSubscription = subscriptions.get(0);
	                log.info("[Stripe][DataManager][ObtenerSuscripcionDeIntent] Última suscripción encontrada: {}", latestSubscription.getId());
	            } else {
	                log.warn("[Stripe][DataManager][ObtenerSuscripcionDeIntent] No se encontraron suscripciones para este cliente.");
	            }

	        } catch (StripeException e) {
	            log.error("[Stripe][DataManager][ObtenerSuscripcionDeIntent] Error al acceder a las suscripciones: {}", e.getMessage(), e);
	        }

	        if (latestSubscription == null) {
	            log.warn("[Stripe][DataManager][ObtenerSuscripcionDeIntent] No se encontró ninguna suscripción válida para el cliente: {}", customerId);
	            return null;
	        }
	        
	        log.debug("[Stripe][DataManager][ObtenerSuscripcionDeIntent] ID de suscripción devuelto: {}", latestSubscription.getId());
	        return latestSubscription.getId();

	    }

	 @Override
	 public String obtenerCustomerIdDelIntent(PaymentIntent intent) {
	     String customerId = intent.getCustomer();
	     if (customerId == null) {
	         log.warn("[Stripe][DataManager][ObtenerCustomerDeIntent] No se encontró un Customer ID en el PaymentIntent.");
	     } else {
	         log.debug("[Stripe][DataManager][ObtenerCustomerDeIntent] Customer ID obtenido: {}", customerId);
	     }
	     return customerId;
	 }


	 @Override
	 @SuppressWarnings("unchecked")
	 public String obtenerSuscripcionIdDelEvent(Event event) {
	     if (event == null) {
	         log.warn("[Stripe][DataManager][ObtenerSuscripcionDeEvent] Evento es null.");
	         return null;
	     }

	     try {
	         Map<String, Object> jsonMap = objectMapper
	                 .readValue(event.getDataObjectDeserializer().getRawJson(), Map.class);

	         if (jsonMap == null) {
	             log.warn("[Stripe][DataManager][ObtenerSuscripcionDeEvent] El JSON del evento es nulo.");
	             return null;
	         }

	         Map<String, Object> parent = (Map<String, Object>) jsonMap.get("parent");
	         if (parent == null) {
	             log.warn("[Stripe][DataManager][ObtenerSuscripcionDeEvent] No se encontró el campo 'parent' en el evento.");
	             return null;
	         }

	         Map<String, Object> subscriptionDetails = (Map<String, Object>) parent.get("subscription_details");
	         if (subscriptionDetails == null) {
	             log.warn("[Stripe][DataManager][ObtenerSuscripcionDeEvent] No se encontró 'subscription_details' en el evento.");
	             return null;
	         }

	         String subscriptionId = (String) subscriptionDetails.get("subscription");
	         if (subscriptionId == null || subscriptionId.isBlank()) {
	             log.warn("[Stripe][DataManager][ObtenerSuscripcionDeEvent] El campo 'subscription' está vacío o nulo.");
	             return null;
	         }

	         log.debug("[Stripe][DataManager][ObtenerSuscripcionDeEvent] Suscripción obtenida: {}", subscriptionId);
	         return subscriptionId;

	     } catch (JsonProcessingException e) {
	         log.error("[Stripe][DataManager][ObtenerSuscripcionDeEvent] Error al procesar JSON del evento.", e);
	         return null;
	     }
	 }


    @Override
    public Long obtenerImporteMensualDesdeSuscripcion(String subscriptionId) {
        log.info("[Stripe][DataManager][ObtenerImporteMensualDesdeSuscripcion] Iniciando obtención de importe mensual para la suscripción: {}", subscriptionId);

        try {
            Subscription subscription = Subscription.retrieve(subscriptionId);
            List<SubscriptionItem> items = subscription.getItems().getData();

            if (items.isEmpty()) {
                log.warn("[Stripe][DataManager][ObtenerImporteMensualDesdeSuscripcion] La suscripción {} no tiene items.", subscriptionId);
                throw new IllegalStateException("La suscripción no tiene items.");
            }

            SubscriptionItem item = items.get(0);
            String priceId = item.getPrice().getId();
            log.info("[Stripe][DataManager][ObtenerImporteMensualDesdeSuscripcion] Obteniendo precio con ID: {}", priceId);

            Price price = Price.retrieve(priceId);
            log.info("[Stripe][DataManager][ObtenerImporteMensualDesdeSuscripcion] Importe mensual obtenido: {} céntimos", price.getUnitAmount());

            return price.getUnitAmount(); // En céntimos

        } catch (StripeException e) {
            log.error("[Stripe][DataManager][ObtenerImporteMensualDesdeSuscripcion] Error al obtener el importe mensual desde Stripe para la suscripción {}", subscriptionId, e);
            throw new ServiceException("Error al obtener el importe mensual desde Stripe", e);
        }
    }

    @Override
    public ApadrinamientoRequest extraerDatosDesdeMetadata(Subscription suscripcion, Long importe) {
        
        if (suscripcion == null) {
            log.error("[Stripe][DataManager][ExtraerDatosDeMetadata] La suscripción proporcionada es null.");
            return null;
        }

        Map<String, String> metadata = suscripcion.getMetadata();
        if (metadata == null || metadata.isEmpty()) {
            log.warn("[Stripe][DataManager][ExtraerDatosDeMetadata] La metadata de la suscripción {} es null o está vacía.", suscripcion.getId());
            return null;
        }

        try {
            Long animalId = Long.parseLong(metadata.getOrDefault("animalId", "0"));
            String alias = metadata.getOrDefault("aliasPadrino", "");
            String nombre = metadata.getOrDefault("nombrePadrino", "");
            String apellidos = metadata.getOrDefault("apellidosPadrino", "");
            String avatar = metadata.getOrDefault("avatar", "");
            String email = metadata.getOrDefault("email", "");
            String paymentMethodId = metadata.getOrDefault("paymentMethodId", "");

  
            String emailSafe = email.isBlank() ? "" : email.replaceAll("(?<=.).(?=[^@]*?@)", "*");

            log.info("[Stripe][DataManager][ExtraerDatosDeMetadata] Datos extraídos correctamente de la suscripción {}. AnimalId={}, PaymentMethodId={}, Email={}",
                     suscripcion.getId(), animalId, paymentMethodId, emailSafe);

            return ApadrinamientoRequest.builder()
                    .animalId(animalId)
                    .email(email)
                    .nombre(nombre)
                    .apellidos(apellidos)
                    .alias(alias)
                    .avatar(avatar)
                    .importe(importe)
                    .paymentMethodId(paymentMethodId)
                    .build();

        } catch (NumberFormatException e) {
            log.error("[Stripe][DataManager][ExtraerDatosDeMetadata] Error al convertir 'animalId' a Long en la suscripción {}: {}", suscripcion.getId(), e.getMessage(), e);
            return null;
        }
    }

    @Override
    public void registrarPago(Apadrinamiento apadrinamiento, String suscripcionId, EstadoPago estado, String causa, String email) {
        registrarPago(apadrinamiento, suscripcionId, estado, apadrinamiento.getImporte(), causa, email);
    }

    @Override
    public void registrarPago(Apadrinamiento apadrinamiento, String suscripcionId, EstadoPago estado, Long importe, String causa, String email) {
        final String logPrefix = "[Stripe][DataManager][RegistrarPago]";

        String emailSafe = email == null ? "null" : email.replaceAll("(?<=.).(?=[^@]*?@)", "*");
        Long padrinoId = apadrinamiento != null && apadrinamiento.getPadrino() != null
            ? apadrinamiento.getPadrino().getId()
            : null;

        log.info("{} Registrando evento de pago. Estado={}, Suscripción={}, PadrinoID={}, Importe={}, Email={}",
                 logPrefix, estado, suscripcionId, padrinoId, importe, emailSafe);

        EventoPago pago = EventoPago.builder()
            .suscripcionId(suscripcionId)
            .padrinoId(padrinoId)
            .importe(importe)
            .causa(causa)
            .email(email)
            .estadoPago(estado)
            .build();

        try {
            eventoPagoService.registrarEvento(pago);
            log.info("{} Registro de pago completado con éxito para la suscripción {}", logPrefix, suscripcionId);
        } catch (Exception e) {
            log.error("{} Error al registrar el evento de pago para la suscripción {}: {}", logPrefix, suscripcionId, e.getMessage(), e);
        }
    }


	@Override
	public Apadrinamiento getApadrinamiento(String suscripcionId) {
		log.info("[Stripe][DataManager][obtenerApadrinamiento] Buscando apadrinamiento para suscripción: {}", suscripcionId);

		Apadrinamiento apadrinamiento = apadrinamientoService.buscarApadrinamientoPorSuscripcionId(suscripcionId);
		if (apadrinamiento == null) {
			log.warn("[Stripe][DataManager][obtenerApadrinamiento] No se ha encontrado el apadrinamiento para la suscripción: {}", suscripcionId);
		} else {
			log.info("[Stripe][DataManager][obtenerApadrinamiento] Apadrinamiento encontrado: {}", apadrinamiento.getId());
		}

		return apadrinamiento;
	}

	@Override
	public String getCausaError(PaymentIntent intent) {
		log.debug("[Stripe][DataManager][CausaError] Analizando la causa del error en PaymentIntent...");

		String causa = "";

		if (intent != null && intent.getLastPaymentError() != null) {
			String codigo = intent.getLastPaymentError().getCode(); // Ej: "card_declined"
			String declineCode = intent.getLastPaymentError().getDeclineCode(); // Ej: "insufficient_funds"
			causa = declineCode != null ? declineCode : codigo;

			log.warn("[Stripe][DataManager][CausaError] Error en PaymentIntent. Código: {}, Detalle: {}", codigo, declineCode != null ? declineCode : "N/A");
		} else {
			log.info("[Stripe][DataManager][CausaError] No se detectaron errores en el PaymentIntent.");
		}

		log.info("[Stripe][DataManager][CausaError] Causa del error identificada: {}", causa);
		return causa;
	}

}
