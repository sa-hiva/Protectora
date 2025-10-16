package com.misa.protectora.entities;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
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
@Table(name = "archivo_solicitudes")
public class ArchivoSolicitud {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank(message = "El número de solicitud no puede ser null")
	@Pattern(regexp = "^Web-\\d{4}-\\d{4}$", message = "El formato debe ser Web-YYYY-NNNN")
	private String numeroSolicitud;

	@NotBlank(message = "El nombre no puede estar vacio")
	@Size(max = 20)
	private String nombre;

	@NotBlank(message = "El apellido no puede estar vacio")
	@Size(max = 50)
	private String apellidos;

	@NotBlank(message = "El email no puede estar vacio")
	@Size(max = 100)
	private String email;

	@NotBlank(message = "El telefono no puede estar vacio")
	@Pattern(regexp = "^\\d{9}$", message = "El teléfono debe tener exactamente 9 dígitos")
	private String telefono;

	@NotNull(message = "El campo idAnimal no puede ser null")
	@Min(1)
	private Long idAnimal;

	@NotBlank(message = "El campo nombreAnimal no puede estar vacio")
	private String nombreAnimal;

	@NotNull(message ="La fecha de solicitud no puede ser null")
	@PastOrPresent (message ="La fecha de solicitud no puede ser futura")
	private LocalDate fechaSolicitud;
		
	@NotNull(message ="La fecha de resolución no puede ser null")
	@PastOrPresent(message ="La fecha de resolcuión no puede ser futura")
	private LocalDate fechaResolucion;
	
	@NotNull(message = "El campo resolucion no puede ser null")
	@NotBlank(message = "El campo resolucion no puede estar vacio")
	private String resolucion;
}


