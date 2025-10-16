package com.misa.protectora.entities;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
@Table(name = "solicitudes")

public class Solicitud {

//	DATOS PERSONALES

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "El número de solicitud no puede ser null")
	@NotBlank(message = "El número de solicitud no puede ser null")
	@Pattern(regexp = "^Web-\\d{4}-\\d{4}$", message = "El formato debe ser Web-YYYY-NNNN")
	private String numeroSolicitud;

	@NotNull(message = "El nombre no puede ser null")
	@NotBlank(message = "El nombre no puede estar vacio")
	@Size(max = 20)
	private String nombre;

	@NotNull(message = "El apellido no puede ser null")
	@NotBlank(message = "El apellido no puede estar vacio")
	@Size(max = 50)
	private String apellidos;

	@NotNull(message = "El email no puede ser null")
	@NotBlank(message = "El email no puede estar vacio")
	@Size(max = 100)
	private String email;

	@NotNull(message = "El telefono no puede ser null")
	@NotBlank(message = "El telefono no puede estar vacio")
	@Pattern(regexp = "^\\d{9}$", message = "El teléfono debe tener exactamente 9 dígitos")
	private String telefono;

	@NotNull(message = "El campo direccion no puede ser null")
	@NotBlank(message = "El campo direccion no puede estar vacio")
	@Size(max = 100)
	private String direccion;

	@NotNull(message = "El campo codigo postal no puede ser null")
	@NotBlank(message = "El campo codigo postal no puede estar vacio")
	@Size(max = 5)
	private String codigoPostal;

	@NotNull(message = "El campo localidad no puede ser null")
	@NotBlank(message = "El campo localidad no puede estar vacio")
	@Size(max = 50)
	private String localidad;

	@NotNull(message = "El campo provincia no puede ser null")
	@NotBlank(message = "El campo provincia no puede estar vacio")
	@Size(max = 50)
	private String provincia;

//	DATOS VIVIEDA

	@NotNull(message = "El campo vivienda no puede ser null")
	@NotBlank(message = "El campo vivienda no puede estar vacio")
	@Size(max = 20)
	private String vivienda;

	@NotNull(message = "El campo propietario no puede ser null")
	@NotBlank(message = "El campo propietario no puede estar vacio")
	@Size(max = 100)
	private String propietario;

	@NotNull(message = "El campo habitantes no puede ser null")
	@Min(1)
	private Integer habitantes;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo dependiente no puede ser null")
	private Boolean dependiente;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo alergias no puede ser null")
	private Boolean alergias;

	@NotNull(message = "El campo destinatario no puede ser null")
	@NotBlank(message = "El campo destinatario no puede estar vacio")
	@Size(max = 100)
	private String destinatario;

	// ESTILO DE VIDA

	@NotNull(message = "El campo lifeStyle no puede ser null")
	@NotBlank(message = "El campo lifeStyle no puede estar vacio")
	@Size(max = 100)
	private String lifeStyle;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo vacaciones no puede ser null")
	private Boolean vacaciones;

	@NotNull(message = "El campo vacaciones texto no puede ser null")
	@NotBlank(message = "El campo vacaciones texto no puede estar vacio")
	@Size(max = 255)
	private String vacacionesTexto;

	@NotNull(message = "El campo horas solo no puede ser null")
	@Min(0)
	@Max(24)
	private Integer horasSolo;

//	EXPERIENCIA ANIMAL  

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo animales antes no puede ser null")
	private Boolean animalesAntes;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo animales ahora no puede ser null")
	private Boolean animalesAhora;

	@NotNull(message = "El campo experiencia no puede ser null")
	@NotBlank(message = "El campo experiencia no puede estar vacio")
	@Lob
	private String experiencia;

	@NotNull(message = "El campo motivo no puede ser null")
	@NotBlank(message = "El campo motivo no puede estar vacio")
	@Lob
	private String motivo;

	@NotNull(message = "El campo comentarios no puede ser null")
	@Lob
	@Builder.Default
	private String comentarios = "";

	// ANIMAL

	@NotNull(message = "El campo idAnimal no puede ser null")
	@Min(1)
	private Long idAnimal;

	@NotNull(message = "El campo nombreAnimal no puede ser null")
	@NotBlank(message = "El campo nombreAnimal no puede estar vacio")
	private String nombreAnimal;

	@NotNull(message = "El campo fotoAnimal no puede ser null")
	@NotBlank(message = "El campo fotoAnimal no puede estar vacio")
	@Lob
	private String fotoAnimal;

	// VARIABLES DE CONTROL

	@NotNull(message = "El campo estadoSolicitud no puede ser null")
	@NotBlank(message = "El campo estadoSolicitud no puede estar vacio")
	@Builder.Default
	private String estadoSolicitud = "pendiente";

	@NotNull(message ="La fecha de solicitud no puede ser null")
	@Builder.Default
	private LocalDate fechaSolicitud = LocalDate.now();
	
	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo entrevista no puede ser null")
	@Builder.Default
	private Boolean entrevista = false;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo visita no puede ser null")
	@Builder.Default
	private Boolean visita = false;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo contrato no puede ser null")
	@Builder.Default
	private Boolean contrato = false;

	@NotNull(message = "el campo comentariosAdmin no puede ser null")
	@Builder.Default
	private String comentariosAdmin = "";
	
	private LocalDate fechaResolucion;
}


