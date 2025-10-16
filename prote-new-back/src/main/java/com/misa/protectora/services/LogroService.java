package com.misa.protectora.services;

import java.util.Set;

import com.misa.protectora.entities.LogroPadrino;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.LogroDTO;

public interface LogroService {

	default Set<LogroDTO> obtenerLogrosDTO(Padrino padrino){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default LogroPadrino guardarLogro(LogroPadrino logroPadrino) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Padrino actualizarLogrosPadrino(Padrino padrino) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	void otorgarLogroFecha(String logro);
}
