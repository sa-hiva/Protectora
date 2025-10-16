package com.misa.protectora.entities;

import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "logros")
public class Logro implements Serializable{

	/**
	 * 
	 */
	private static final long serialVersionUID = 1335204978233228732L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "el campo nombre no puede ser nulo")
	@NotBlank(message = "el campo nombre no puede estar en blanco")
	@Column(unique = true)
	private String nombre;

	@NotNull(message = "el campo imagen no puede ser nulo")
	@NotBlank(message = "el campo imagen no puede estar en blanco")
	@Size(max = 255, message = "el imagen no puede tener mas de 255 caracteres")
	private String imagen;

	@NotNull(message = "el campo alt no puede ser nulo")
	@NotBlank(message = "el campo alt no puede estar en blanco")
	@Size(max = 255, message = "el alt no puede tener mas de 255 caracteres")
	private String alt;

	@NotNull(message = "el campo tipo no puede ser nulo")
	@NotBlank(message = "el campo tipo no puede estar en blanco")
	@Size(max = 45)
	private String tipo;
	
	@Min(1)
	@Max(6)
	@NotNull(message="La rareza de un logro no puede ser nula")
	private Integer rareza;
	
	@NotBlank(message="La descripción no puede ser nula ni estar en blanco")
	@Size(max = 300)
	private String descripcion;
}
