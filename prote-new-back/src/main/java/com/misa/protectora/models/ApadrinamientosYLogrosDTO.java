package com.misa.protectora.models;

import java.util.Set;

import com.misa.protectora.entities.Apadrinamiento;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApadrinamientosYLogrosDTO {
	
	Set<ApadrinamientoPublicoDTO> apadrinamientosPublicos;
	Set<Apadrinamiento> apadrinamientos;
	Set<LogroDTO> logros;

}
