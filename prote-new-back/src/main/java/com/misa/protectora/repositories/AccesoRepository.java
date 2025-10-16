package com.misa.protectora.repositories;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

import com.misa.protectora.entities.Acceso;

public interface AccesoRepository extends CrudRepository<Acceso, Long> {

	@Query("SELECT a FROM Acceso a WHERE a.email = :email")
	Acceso obtenerPorEmail(@Param("email") String email);


	@Query("SELECT a FROM Acceso a JOIN FETCH a.padrino p WHERE p.id = :id")
	public Acceso findByPadrinoId(Long id);


	void deleteByPadrinoId(Long id);

}
