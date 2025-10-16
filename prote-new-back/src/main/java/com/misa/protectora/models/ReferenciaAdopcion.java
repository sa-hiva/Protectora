package com.misa.protectora.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReferenciaAdopcion {

	private Boolean animalDenegadoAntes;
	
	private Boolean adoptadoAntes;
}
