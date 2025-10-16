package com.misa.protectora.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;

import com.misa.protectora.entities.Logro;

public interface LogroRepository extends CrudRepository<Logro, Long> {
	
	@Query(" FROM Logro l")
public List<Logro> findAll();
}
