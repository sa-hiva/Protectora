package com.misa.protectora.entities;


import java.io.Serializable;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.misa.protectora.configuration.Rol;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "accesos")
public class Acceso implements Serializable{
	
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@NotNull(message = "el campo email no puede ser nulo")
	@NotBlank(message = "el campo email no puede estar en blanco")
	@Email(message = "introduce un formato de email válido")
	@Size(max = 254, message = "el correo electrónico no puede tener más de 254 caracteres")
	@Column(unique = true)
	private String email;

	@NotNull(message ="el campo codigoAcceso no puede ser nulo")
	@NotBlank(message ="el campo codigoAcceso no puede ser nulo")
	@Column(length = 6)
	@Size(min = 6, max = 6)
	@JsonIgnore
	private String codigo;

	@NotNull(message ="el campo ultimoAcceso no puede ser nulo")
	@JsonIgnore
	@Column(nullable = false)
	private LocalDateTime ultimoAcceso;
	
	@OneToOne
	@JoinColumn(name = "padrino_id", unique = true)
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Padrino padrino;
	
	@Enumerated(EnumType.STRING)
	@Builder.Default
	private Rol rol = Rol.USER;
	
	private String password;

	
	}