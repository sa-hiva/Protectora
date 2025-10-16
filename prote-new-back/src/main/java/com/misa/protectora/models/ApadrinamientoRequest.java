package com.misa.protectora.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class ApadrinamientoRequest {
	
	private String nombre;
	
	private String apellidos;
	
	private String email;
	
	private String avatar;
	
	private String alias;
	
	private String paymentMethodId;
	
	private Long importe;
	
	private Long animalId;
	

}
