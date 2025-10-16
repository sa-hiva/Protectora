package com.misa.protectora.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.stripe.Stripe;

import jakarta.annotation.PostConstruct;

@Service
public class StripeInitializer {

	@Value("${stripe.secret.key}")
	private String stripeSecretKey;
	
	@PostConstruct
	public void init() {
		Stripe.apiKey=stripeSecretKey;
	}
}
