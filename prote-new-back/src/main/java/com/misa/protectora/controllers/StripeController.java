package com.misa.protectora.controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.services.StripeWebhookHandlerService;
import com.stripe.exception.SignatureVerificationException;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/public/stripe/")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class StripeController {

	private final StripeWebhookHandlerService stripeWebhookHandlerService;

	private static final String STRIPE_SIGNATURE_HEADER = "Stripe-Signature";
	
	@Value("${stripe.webhook.key}")
	private String webhookKey;

	@PostMapping("/webhook")
	public ResponseEntity<String> handleWebhook(@RequestBody String payload,
			@RequestHeader(STRIPE_SIGNATURE_HEADER) String sigHeader) {
		try {
			stripeWebhookHandlerService.handleStripeEvent(payload, sigHeader, webhookKey);
			return ResponseEntity.ok("Event processed successfully");
		} catch (SignatureVerificationException e) {
			log.warn("[StripeController] Se recibió un webhook de Stripe con firma inválida y se generó un SignatureVerificationException", e);
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
		}
	}
}
