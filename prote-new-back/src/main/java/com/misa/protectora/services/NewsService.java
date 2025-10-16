package com.misa.protectora.services;

import com.misa.protectora.entities.New;

public interface NewsService {


	default New obtenerPorId(Long id){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default New actualizarNew(New noticia) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default void eliminarNew(Long id) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

}
