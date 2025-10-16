package com.misa.protectora.models;

import com.misa.protectora.entities.Padrino;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PadrinoYTokenDTO {

	private Padrino padrino;
	private String token;
}
