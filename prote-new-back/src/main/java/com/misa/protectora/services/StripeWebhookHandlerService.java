package com.misa.protectora.services;

import com.stripe.exception.SignatureVerificationException;

public interface StripeWebhookHandlerService {

	void handleStripeEvent(String payload, String sigHeader, String endpointSecret)
			throws SignatureVerificationException;

}
