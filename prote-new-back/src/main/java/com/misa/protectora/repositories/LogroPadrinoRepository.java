package com.misa.protectora.repositories;

import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.entities.LogroPadrino;

public interface LogroPadrinoRepository extends CrudRepository<LogroPadrino, Long> {
	

public Iterable<LogroPadrino> findByPadrinoId(Long padrinoId);
}
