package com.misa.protectora.models;

import java.time.LocalDate;

public record ApadrinamientoPublicoDTO(Long id, Long animalId, String nombreAnimal, LocalDate fechaInicio,
		LocalDate fechaFin, String estatus, String fotoAnimal, String tiempoPadrino, PadrinoPublicoDTO padrinoPublico) {
}