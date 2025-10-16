package com.misa.protectora.entities;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.Period;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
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
@Entity
@Table(name = "animales")
public class Animal implements Serializable{

	/**
	 * 
	 */
	private static final long serialVersionUID = -6550901489781584252L;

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
	@Size(max = 10)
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
	@Column(columnDefinition = "tinyint")
	private Boolean esterilizado;

	@Column(name = "fecha_nacimiento")
	@PastOrPresent(message = "La fecha de nacimiento no puede se rposterior a hoy")
	@NotNull(message = "La fecha de nacimiento no puede ser nula")
	private LocalDate fechaNacimiento;

	@Column(name = "fecha_entrada")
	@NotNull(message = "La fecha de entrada no puede ser nula")
	private LocalDate fechaEntrada;

	@NotNull(message = "El campo actividad no puede ser nula")
	@NotBlank(message = "El campo actividad no puede estar en blanco")
	@Size(max = 10)
	private String actividad;

	@Column(name = "necesita_padrinos", columnDefinition = "tinyint")
	@NotNull(message = "El campo necesita padrinos no puede ser nulo")
	private Boolean necesitaPadrinos;

	@Column(name = "necesita_familia", columnDefinition = "tinyint")
	@NotNull(message = "El campo necesita familia no puede ser nulo")
	private Boolean necesitaFamilia;

	@Column(name = "necesidades_especiales", columnDefinition = "tinyint")
	@NotNull(message = "El campo necesidades especiales no puede ser nulo")
	private Boolean necesidadesEspeciales;

	@Column(name = "necesidades_especiales_texto")
	private String necesidadesEspecialesTexto;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo licencia no puede ser nulo")
	private Boolean licencia;

	@OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
	private Foto fotoPrincipal;

	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@OneToMany(mappedBy = "animal", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("id ASC")
	private Set<Foto> fotos;

	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@OneToMany(mappedBy = "animal", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
	private Set<Apadrinamiento> apadrinamientos;

	@ToString.Exclude
	@EqualsAndHashCode.Exclude
	@OneToMany(mappedBy = "animal", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("fecha DESC")
	private Set<New> news;

	@Column(columnDefinition = "tinyint")
	@NotNull(message = "El campo visible no puede ser nulo")
	@Builder.Default
	private Boolean visible = true;

	@PastOrPresent
	private LocalDate fechaAdopcion;

	public String getEdad() {
		Period periodo = Period.between(this.fechaNacimiento, LocalDate.now());
		if (periodo.getYears() < 1) {
			return periodo.getMonths() + " meses";
		} else if (periodo.getYears() == 1) {
			return "1 año";
		} else {
			return periodo.getYears() + " años";
		}

	}

	public String getRangoEdad() {
		Period periodo = Period.between(this.fechaNacimiento, LocalDate.now());
		if (periodo.getYears() < 1) {
			return "cachorro";
		} else if (periodo.getYears() >= 1 && periodo.getYears() <= 3) {
			return "joven";
		} else if (periodo.getYears() > 3 && periodo.getYears() <= 7) {
			return "adulto";
		} else {
			return "viejito";
		}
	}

	public String[] getNecesidades() {
		String[] necesidades = new String[] { "", "" };
		if (necesitaPadrinos) {
			necesidades[0] = "padrinos";
		}
		if (necesitaFamilia) {
			necesidades[1] = "familia";
		}
		return necesidades;

	}

	public String[] getOtros() {
		String[] otros = new String[] { "", "" };
		if (licencia) {
			otros[0] = "licencia";
		}
		if (necesidadesEspeciales) {
			otros[1] = "necesidadesEspeciales";
		}

		return otros;
	}

}
