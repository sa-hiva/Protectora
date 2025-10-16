package com.misa.protectora.services;

import org.springframework.stereotype.Service;

import com.misa.protectora.entities.New;
import com.misa.protectora.repositories.NewsRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class NewsServiceImpl implements NewsService{
	
	
	private final NewsRepository newsRepository;
	
	@Override
	public New obtenerPorId(Long id) {
	    log.info("[NewsService][ObtenerPorId] Buscando noticia con ID={}", id);
	    return newsRepository.findById(id).orElse(null);
	}

	@Override
	public New actualizarNew(New noticia) {
	    log.info("[NewsService][ActualizarNew] Actualizando noticia con ID={}", noticia.getId());
	    return newsRepository.save(noticia);
	}

	@Override
	public void eliminarNew(Long id) {
	    log.info("[NewsService][EliminarNew] Eliminando noticia con ID={}", id);
	    newsRepository.deleteById(id);
	}



}
