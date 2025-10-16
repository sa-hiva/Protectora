package com.misa.protectora.services;

import java.io.File;
import java.io.IOException;
import java.util.Set;

import com.misa.protectora.entities.Animal;

public interface ImageService {
	

	default Animal convertirImagenes(String[] base64Images, Animal animal) throws IOException{
		throw new ServiceException("NO IMPLEMENTADO");
	}

	File prepararDirectorio(Long idAnimal, Set<String> fotos);


}
