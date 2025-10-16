package com.misa.protectora.repositories;

import java.util.Set;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.entities.Apadrinamiento;

public interface ApadrinamientoRepository extends CrudRepository<Apadrinamiento, Long> {

	public Apadrinamiento findBySuscripcionId(String suscripcionId);

	@Query("""
			SELECT a FROM Apadrinamiento a
			JOIN FETCH a.animal
			JOIN FETCH a.padrino p
			LEFT JOIN FETCH p.logros
			WHERE a.animal = :animal AND a.estatus <> :estatus
			""")
	Set<Apadrinamiento> findByAnimalAndEstatusNot(@Param("animal") Animal animal, @Param("estatus") String estatus);

	@Query("""
			SELECT a FROM Apadrinamiento a
			JOIN FETCH a.animal
			JOIN FETCH a.padrino p
			LEFT JOIN FETCH p.logros l
			LEFT JOIN FETCH l.logro
			WHERE a.estatus <> :estatus""")
	Set<Apadrinamiento> findAllByEstatusNot(@Param("estatus") String estatus);

}
