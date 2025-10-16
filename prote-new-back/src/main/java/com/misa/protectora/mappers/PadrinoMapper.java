package com.misa.protectora.mappers;

import org.mapstruct.Mapper;

import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.PadrinoPublicoDTO;

@Mapper(componentModel = "spring")
public interface PadrinoMapper {


    PadrinoPublicoDTO toDto(Padrino padrino);


}

