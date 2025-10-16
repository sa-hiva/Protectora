package com.misa.protectora.entities;

import java.io.Serializable;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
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
@Table(name = "fotos")
public class Foto implements Serializable {
	
	private static final long serialVersionUID = 926658443772110500L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "el campo src no puede ser nulo")
	@NotBlank(message = "el campo src no puede estar en blanco")
	@Lob
	private String src;

	@NotNull(message = "el campo alt no puede ser nulo")
	@NotBlank(message = "el campo alt puede estar en blanco")
	@Size(max = 200)
	private String alt;

	@NotNull
	@ManyToOne
	@JoinColumn(name = "animal_id")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@JsonIgnore
	private Animal animal;
}
