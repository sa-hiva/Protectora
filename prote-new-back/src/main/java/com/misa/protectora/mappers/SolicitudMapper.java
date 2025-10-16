package com.misa.protectora.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.misa.protectora.entities.ArchivoSolicitud;
import com.misa.protectora.entities.Solicitud;

@Mapper(componentModel = "spring")
public interface SolicitudMapper {

	@Mapping(target = "id", ignore = true)
    @Mapping(source = "estadoSolicitud", target = "resolucion")
    ArchivoSolicitud toArchivoSolicitud(Solicitud solicitud);
}




