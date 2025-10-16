package com.misa.protectora.models;

import java.time.LocalDate;

import com.misa.protectora.entities.Animal;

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
import lombok.ToString;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModeloNew {
	

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull(message = "el titular no puede ser nulo")
	@NotBlank(message = "el titular no puede estar en blanco")
	@Size(max = 75)
	private String titular;

	@NotNull(message = "el texto no puede ser nulo")
	@NotBlank(message = "el texto no puede estar en blanco")
	@Lob
	private String texto;

	@NotNull
	@PastOrPresent(message = "la noticia no puede ser futura")
	private LocalDate fecha;

	@NotNull
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Animal animal;

}
