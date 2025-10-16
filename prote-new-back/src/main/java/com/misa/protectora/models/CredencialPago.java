package com.misa.protectora.models;

import java.time.LocalDateTime;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CredencialPago {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String suscripcionId;

	private String customerId;

	private String clientSecret;

	private String paymentIntentId;

	@NotNull
	@PastOrPresent
	@Builder.Default
	private LocalDateTime fechaCreacion = LocalDateTime.now();

	public boolean isExpirada() {
		return fechaCreacion.isBefore(LocalDateTime.now().minusHours(2)); // Ejemplo de expiración
	}
}
