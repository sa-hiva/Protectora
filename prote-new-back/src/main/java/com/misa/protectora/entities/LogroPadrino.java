package com.misa.protectora.entities;

import java.io.Serializable;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "logros_padrino", uniqueConstraints = {
	    @UniqueConstraint(columnNames = {"padrino_id", "logro_id"})
	})

public class LogroPadrino implements Serializable{
	
	/**
	 * 
	 */
	private static final long serialVersionUID = 1506522168995526828L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@NotNull
	@ManyToOne
	@JsonIgnore
	@ToString.Exclude
	private Padrino padrino;
	
	@NotNull
	@ManyToOne
	private Logro logro;
	

	@Builder.Default
	@Column(columnDefinition = "TINYINT")
	private boolean visto = false;
	
	@NotNull
	@Builder.Default
	@PastOrPresent
	private LocalDate fechaObtencion = LocalDate.now();


}
