package com.misa.protectora.models;

import java.time.LocalDate;

public record LogroDTO(Long id, String nombre, String imagen, String alt, String tipo, String descripcion, Boolean visto, LocalDate fechaObtencion, Integer rareza) {
}
