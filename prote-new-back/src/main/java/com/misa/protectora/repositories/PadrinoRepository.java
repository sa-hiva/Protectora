package com.misa.protectora.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

import com.misa.protectora.entities.Padrino;

public interface PadrinoRepository extends CrudRepository<Padrino,Long>{
	
	@Query("""
		    SELECT DISTINCT p FROM Padrino p
		    LEFT JOIN FETCH p.apadrinamientos a
		    LEFT JOIN FETCH a.animal an
		    LEFT JOIN FETCH an.fotoPrincipal
		    LEFT JOIN FETCH an.fotos
		    LEFT JOIN FETCH p.logros l
		    LEFT JOIN FETCH l.logro
		    WHERE p.email = :email
		""")
		Padrino findByEmail(@Param("email") String email);
	
	@Query("""
		    SELECT DISTINCT p FROM Padrino p
		    LEFT JOIN FETCH p.apadrinamientos a
		    LEFT JOIN FETCH a.animal an
		    LEFT JOIN FETCH an.fotoPrincipal
		    LEFT JOIN FETCH an.fotos
		    LEFT JOIN FETCH p.logros l
		    LEFT JOIN FETCH l.logro
		    WHERE p.id = :id
		""")
	Optional<Padrino> findById(@Param("id") Long id);


		public Boolean existsByAlias(String alias);

	
}
