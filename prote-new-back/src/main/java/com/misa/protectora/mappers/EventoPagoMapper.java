package com.misa.protectora.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.misa.protectora.entities.EventoPago;
import com.misa.protectora.models.EventoPagoDTO;

@Mapper(componentModel = "spring")
public interface EventoPagoMapper {

    // Entidad → DTO
    @Mapping(source = "estadoPago", target = "estadoPago")
    EventoPagoDTO toDto(EventoPago eventoPago);

}

