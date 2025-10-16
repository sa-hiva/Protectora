package com.misa.protectora.services;

import java.util.Set;
import java.util.concurrent.CompletableFuture;

import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Apadrinamiento;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.models.ApadrinamientoPublicoDTO;
import com.misa.protectora.models.ApadrinamientoRequest;
import com.misa.protectora.models.PerfilPadrinoRequest;
import com.misa.protectora.models.StatsApadrinamiento;

public interface ApadrinamientoService {
	
	default Padrino buscarPadrinoPorEmail(String email) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Padrino buscarPadrinoPorId(Long id) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Padrino crearPadrino(ApadrinamientoRequest request, Acceso acceso) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Padrino guardarPadrino(Padrino padrino) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Apadrinamiento crearApadrinamiento(ApadrinamientoRequest request, Padrino padrino, String suscripcionId) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}
	
	default Padrino actualizarTitulos(Padrino padrino) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default CompletableFuture<Void> enviarEmailApadrinamiento(Apadrinamiento apadrinamiento, String accion){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Boolean existeAlias(String alias) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default void cancelarApadrinamiento(String suscripcionId) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Apadrinamiento buscarApadrinamientoPorSuscripcionId(String suscripcionId){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default Apadrinamiento guardarApadrinamiento(Apadrinamiento apadrinamiento) {
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	default void cancelarApadrinamientosPorAprobacion(Long animalId){
		throw new ServiceException("NO ESTÁ IMPLEMENTADO");
	}

	Padrino editarDatosPadrino(Long padrinoId, PerfilPadrinoRequest request);

	Iterable<Padrino> obtenerPadrinos();

	Set<ApadrinamientoPublicoDTO> obtenerApadrinamientosPublicos(Padrino padrino);

	Padrino obtenerPadrinoPorEmail(String email);

	StatsApadrinamiento obtenerStatsApadrinamiento();

	void eliminarPadrinoPorId(Long id);


}
