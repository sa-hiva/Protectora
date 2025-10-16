package com.misa.protectora.models;

import java.time.LocalDate;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class ModeloFichaAnimal {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "El nombre no puede ser null")
	@NotBlank(message = "El nombre no puede estar vacio")
	@Size(max = 20)
	private String nombre;

	@NotNull(message = "La especie no puede ser nula")
	@NotBlank(message = "La especie no puede estar en blanco")
	@Size(max = 10)
	private String especie;

	@Size(max = 20)
	private String raza;
	
	@NotNull(message = "El campo size no puede ser nulo")
	@NotBlank(message = "El campo size no puede estar en blanco")
	@Size(max=10)
	private String size;

	@NotNull(message = "La descripcion no puede ser nula")
	@NotBlank(message = "La descripcion no puede estar en blanco")
	@Lob
	private String descripcion;

	@NotNull(message = "El campo sexo no puede ser nulo")
	@NotBlank(message = "El campo sexo no puede estar en blanco")
	@Size(max = 10)
	private String sexo;

	@NotNull(message = "El campo esterilizado no puede ser nulo")
	private Boolean esterilizado;


	@PastOrPresent(message = "La fecha de nacimiento no puede se rposterior a hoy")
	@NotNull(message = "La fecha de nacimiento no puede ser nula")
	private LocalDate fechaNacimiento;

	@NotNull(message = "La fecha de entrada no puede ser nula")
	private LocalDate fechaEntrada;

	@NotNull(message = "El campo actividad no puede ser nula")
	@NotBlank(message = "El campo actividad no puede estar en blanco")
	@Size(max = 10)
	private String actividad;

	@NotNull(message = "El campo necesita padrinos no puede ser nulo")
	private Boolean necesitaPadrinos;

	@NotNull(message = "El campo necesita familia no puede ser nulo")
	private Boolean necesitaFamilia;

	@NotNull(message = "El campo necesidades especiales no puede ser nulo")
	private Boolean necesidadesEspeciales;
	
	private String necesidadesEspecialesTexto;

	@NotNull(message = "El campo licencia no puede ser nulo")
	private Boolean licencia;
	
	@EqualsAndHashCode.Exclude
	private String[] fotos;
	
	@NotNull
	private String fotoPrincipal;
}
