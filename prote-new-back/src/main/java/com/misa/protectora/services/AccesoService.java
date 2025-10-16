package com.misa.protectora.services;

import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Padrino;

public interface AccesoService {
	
	default Acceso guardarAcceso(Acceso acceso) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Acceso obtenerAccesoPorEmail(String email) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default String generarCodigo(){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default void enviarEmailAcceso(Padrino padrino, Acceso acceso){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Acceso vincularPadrinoAcceso(Padrino padrino, Acceso acceso) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");	
	}

	Acceso obtenerAccesoPorPadrinoId(Long id);




}
