package com.misa.protectora.services;

import com.misa.protectora.entities.Solicitud;

public interface SolicitudService {


	default String generarNumeroSolicitud(){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Solicitud guardarSolicitud (Solicitud solicitud) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Solicitud modificarSolicitud(Solicitud solicitud) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default void eliminarSolicitudPorId(Long id) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Iterable<Solicitud> obtenerSolicitudes(){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	Solicitud resolverSolicitud(Solicitud solicitud, String accion);

	void archivarSolicitud(Solicitud solicitud);

	Solicitud obtenerSolicitudPorId(Long id);

	Solicitud obtenerSolicitudPorNumeroSolicitud(String numeroSolicitud);

	void archivarSolicitudesAntiguas();

}
