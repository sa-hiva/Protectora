package com.misa.protectora.entities;

import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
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
@Table(name = "padrinos")
public class Padrino implements Serializable {

	private static final long serialVersionUID = -442309137039839411L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "el campo nombre no puede ser nulo")
	@NotBlank(message = "el campo nombre no puede estar en blanco")
	@Size(max = 20)
	private String nombre;

	@NotNull(message = "el campo apellidos no puede ser nulo")
	@NotBlank(message = "el campo apellidos no puede estar en blanco")
	@Size(max = 40)
	private String apellidos;

	@Size(max = 20)
	@Column(unique = true)
	private String alias;

	@NotNull(message = "el campo email no puede ser nulo")
	@NotBlank(message = "el campo email no puede estar en blanco")
	@Email(message = "introduce un formato de email válido")
	@Size(max = 254, message = "el correo electrónico no puede tener más de 254 caracteres")
	@Column(unique = true)
	private String email;

	@NotNull(message = "el campo avatar no puede ser nulo")
	@NotBlank(message = "el campo avatar no puede estar en blanco")
	@Size(max = 255, message = "el avatar no puede tener mas de 255 caracteres")
	private String avatar;

	@Size(max = 255, message = "el titulo no puede tener mas de 255 caracteres")
	private String titulo;
	
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@OneToMany(mappedBy = "padrino",  cascade = {CascadeType.PERSIST, CascadeType.MERGE})
	@JsonIgnore
	@Builder.Default
	private Set<Apadrinamiento> apadrinamientos = new HashSet<>();

	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@OneToMany(mappedBy = "padrino", cascade = CascadeType.ALL, orphanRemoval = true)
	@Builder.Default
	private Set<LogroPadrino> logros = new HashSet<>();
	
	public Long getApadrinamientosActivos() {
		return this.getApadrinamientos().stream()
				.filter(apadrinamiento -> !apadrinamiento.getEstatus().equalsIgnoreCase("finalizado"))
				.count();

	}
}
