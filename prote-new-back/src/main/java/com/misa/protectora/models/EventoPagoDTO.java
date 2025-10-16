package com.misa.protectora.models;

import java.time.LocalDateTime;

public record EventoPagoDTO(Long id, String suscripcionId, Long importe, Long padrinoId, LocalDateTime fechaEvento,
		String estadoPago, String causa) {
}
