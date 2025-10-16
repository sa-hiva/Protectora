package com.misa.protectora.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class CodigoAccesoRequest {
	
	private String codigo;
	private String email;
	private Boolean padrinoNuevo;
	

}
