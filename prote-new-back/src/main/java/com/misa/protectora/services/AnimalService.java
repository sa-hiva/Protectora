package com.misa.protectora.services;

import java.util.Set;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.models.AnimalDTO;
import com.misa.protectora.models.ModeloFichaAnimal;

public interface AnimalService {
	
	default Iterable<Animal> obtenerTodos(){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Animal obtenerporId(Long id){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Animal guardarAnimal(Animal animal) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default void retirarAnimal(Long id) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Animal registrarAnimal(ModeloFichaAnimal fichaAnimal) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	void retirarAnimalesAdoptados();

	Set<AnimalDTO> obtenerAnimalesPublicos();
	
}
