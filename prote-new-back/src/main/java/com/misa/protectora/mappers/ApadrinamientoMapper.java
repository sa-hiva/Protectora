package com.misa.protectora.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.models.ApadrinamientoPublicoDTO;

@Mapper(componentModel = "spring", uses = {PadrinoMapper.class})
public interface ApadrinamientoMapper {

    @Mapping(target = "animalId", source = "animal.id")
    @Mapping(target = "nombreAnimal", source = "animal.nombre")
    @Mapping(target = "tiempoPadrino", expression = "java(ap.getTiempoPadrino())")
    @Mapping(target = "padrinoPublico", source = "padrino") // Usa PadrinoMapper automáticamente
    ApadrinamientoPublicoDTO toDto(Apadrinamiento ap);
}



