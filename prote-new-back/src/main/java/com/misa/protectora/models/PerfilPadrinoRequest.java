package com.misa.protectora.models;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerfilPadrinoRequest {
	
	@NotNull
	@NotBlank
	@Email
	String email;
	
	@NotNull
	@NotBlank
	String avatar;
	
	@NotNull
	@NotBlank
	String alias;
	
	@NotNull
	@NotBlank
	String nombre;
	
	@NotNull
	@NotBlank
	String apellidos;

}
