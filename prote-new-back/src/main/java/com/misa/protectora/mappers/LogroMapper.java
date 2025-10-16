package com.misa.protectora.mappers;

import java.util.Set;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.misa.protectora.entities.LogroPadrino;
import com.misa.protectora.models.LogroDTO;

@Mapper(componentModel = "spring")
public interface LogroMapper {

	    @Mapping(source = "logro.id", target = "id")
	    @Mapping(source = "logro.nombre", target = "nombre")
	    @Mapping(source = "logro.imagen", target = "imagen")
	    @Mapping(source = "logro.alt", target = "alt")
	    @Mapping(source = "logro.tipo", target = "tipo")
	    @Mapping(source = "logro.rareza", target = "rareza")
	    @Mapping(source = "logro.descripcion", target = "descripcion")
	    @Mapping(source = "visto", target = "visto")
	    @Mapping(source = "fechaObtencion", target = "fechaObtencion")
	    LogroDTO toDto(LogroPadrino logroPadrino);

	    Set<LogroDTO> toDtoSet(Set<LogroPadrino> logrosPadrino);

}
