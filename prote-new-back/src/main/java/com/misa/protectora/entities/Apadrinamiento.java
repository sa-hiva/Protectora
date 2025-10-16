package com.misa.protectora.entities;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.Period;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.stream.Collectors;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
@Table(name = "apadrinamientos")
public class Apadrinamiento implements Serializable{


	private static final long serialVersionUID = -5239593816422799691L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "animal_id")
	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@JsonIgnore
	private Animal animal;


	@ManyToOne(optional = true)
	@JoinColumn(name = "padrino_id")
//	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	private Padrino padrino;

	@NotNull(message = "el campo suscripcionId no puede ser nulo")
	@NotBlank(message = "el campo suscripcionId no puede estar en blanco")
	@Size(max = 255, message = "el suscripcionId no puede tener mas de 255 caracteres")
	private String suscripcionId;

	@NotNull(message = "el campo importe no puede ser nulo")
	@Min(3)
	@Max(100)
	private Long importe;

	@NotNull(message = "el campo fechaInicio no puede ser nulo")
	@Builder.Default
	private LocalDate fechaInicio = LocalDate.now();

	private LocalDate fechaFin;

	@NotNull(message = "el campo estatus no puede ser nulo")
	@NotBlank(message = "el campo estatus no puede estar en blanco")
	@Size(max = 45, message = "el estatus no puede tener mas de 255 caracteres")
	@Builder.Default
	private String estatus = "activo";

	@NotNull
	private String fotoAnimal;

	public Long getAnimalId() {
		return this.animal.getId();
	}

	public String getNombreAnimal() {
		return this.animal.getNombre();
	}

	public String getTiempoPadrino() {
		
		if(padrino == null) {
			return "";
		}
		
		Set<Apadrinamiento> apadrinamientos = this.getPadrino().getApadrinamientos().stream()
				.filter(apadrinamiento -> apadrinamiento.getAnimal().equals(this.getAnimal()))
				.collect(Collectors.toSet());

		LocalDate base = LocalDate.of(2000, 1, 1);
		LocalDate hoy = LocalDate.now();


		long diasTotales = apadrinamientos.stream().mapToLong(ap -> {
			LocalDate fin = ap.getFechaFin() != null ? ap.getFechaFin() : hoy;
			return ChronoUnit.DAYS.between(ap.getFechaInicio(), fin);
		}).sum();

		LocalDate fechaFinal = base.plusDays(diasTotales);
		Period tiempoTotal = Period.between(base, fechaFinal);

		int years = tiempoTotal.getYears();
		int months = tiempoTotal.getMonths();
		int days = tiempoTotal.getDays();

		StringBuilder tiempo = new StringBuilder();

		if (years >= 1) {
			tiempo.append(years == 1 ? "1 año" : years + " años");
			if (months >= 1) {
				tiempo.append(" y ");
			}
		}

		if (months >= 1) {
			tiempo.append(months == 1 ? "1 mes" : months + " meses");
		}

		if (years < 1 && months < 1) {
			tiempo.append(days <= 1 ? "1 día" : days + " días");
		}

		return tiempo.toString();

	}
}
