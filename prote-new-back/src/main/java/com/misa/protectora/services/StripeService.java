package com.misa.protectora.services;

import com.misa.protectora.models.ApadrinamientoRequest;
import com.misa.protectora.models.SuscripcionResponse;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;

public interface StripeService {

	default Customer crearCustomer(ApadrinamientoRequest request) throws StripeException {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default String crearSuscripcion(ApadrinamientoRequest request) throws StripeException {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default void cancelarSuscripcionStripe(String subscriptionId) throws StripeException {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default SuscripcionResponse modificarSuscripcion(String subscriptionId, ApadrinamientoRequest request)  throws StripeException{
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	void pagarSuscripcion(String suscripcionId);

}
