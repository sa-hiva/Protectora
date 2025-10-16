package com.misa.protectora.repositories;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.entities.Animal;

public interface AnimalRepository extends CrudRepository<Animal,Long>{
	
	@Query("""
		    SELECT DISTINCT a FROM Animal a
		    LEFT JOIN FETCH a.fotoPrincipal
		    LEFT JOIN FETCH a.fotos
		    LEFT JOIN FETCH a.apadrinamientos ap
		    LEFT JOIN FETCH ap.padrino
		    LEFT JOIN FETCH a.news
		    WHERE a.visible = true
		""")
		List<Animal> getAnimalesVisiblesConTodo();
	
	
	

	@EntityGraph(attributePaths = {
	        "fotoPrincipal",
	        "fotos",
	        "apadrinamientos",
	        "news"
	    })
	Animal findByIdAndVisibleIsTrue(Long id);
	
	List<Animal> findByFechaAdopcionBefore(LocalDate fechaLimite);
	
	 @EntityGraph(attributePaths = {
		        "fotoPrincipal",
		        "fotos",
		        "apadrinamientos",
		        "news"
		    })
		    List<Animal> findAll();

		    @EntityGraph(attributePaths = {
		        "fotoPrincipal",
		        "fotos",
		        "apadrinamientos",
		        "news"
		    })
		    Optional<Animal> findById(Long id);

}
