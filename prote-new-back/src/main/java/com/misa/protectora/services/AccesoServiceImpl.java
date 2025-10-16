package com.misa.protectora.services;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.CompletableFuture;

import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.Rol;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.entities.Padrino;
import com.misa.protectora.repositories.AccesoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccesoServiceImpl implements AccesoService {

	private final Random random = new Random();
	
	private final EmailService emailService;
	
	private final AccesoRepository accesoRepository;
	
	private final LogUtilsService logUtilsService;

	
	@Override
	public Acceso guardarAcceso(Acceso acceso) {
		return accesoRepository.save(acceso);
	}

	@Override
	public Acceso obtenerAccesoPorEmail(String email) {
		return accesoRepository.obtenerPorEmail(email);
	}
	
	@Override
	public Acceso obtenerAccesoPorPadrinoId(Long id) {
		return accesoRepository.findByPadrinoId(id);
	}

	@Override
	public String generarCodigo() {
        int codigo = 100000 + random.nextInt(900000); 
        return String.valueOf(codigo);
	}
	
	@Override
	public void enviarEmailAcceso(Padrino padrino, Acceso acceso) {
	    CompletableFuture.runAsync(() -> {
	        try {
	            log.info("[AccesoService][EnviarEmailAcceso] Preparando email para enviar código de acceso a: {}", logUtilsService.ofuscarEmail(acceso.getEmail()));

	            Map<String, String> datos = new HashMap<>();
	            if (padrino != null) {					
	                datos.put("nombre", "Hola " + padrino.getNombre());
	            } else {
	                datos.put("nombre", "Hola");
	            }
	            datos.put("codigo", acceso.getCodigo());

	            String texto = emailService.cargarPlantillaHtmlConDatos("emailCodigoAcceso.html", datos);
	            emailService.enviarEmail(acceso.getEmail(), "Tu código de acceso", texto);

	            log.info("[AccesoService][EnviarEmailAcceso] Email con código enviado correctamente a: {}", logUtilsService.ofuscarEmail(acceso.getEmail()));
	        } catch (IOException e) {	
	            log.error("[AccesoService][EnviarEmailAcceso] Error enviando email de código de acceso a: {}", logUtilsService.ofuscarEmail(acceso.getEmail()), e);
	        }
	    });
	}

	@Override
	public Acceso vincularPadrinoAcceso(Padrino padrino, Acceso acceso) {
	    if (acceso != null) {
	        log.info("[AccesoService][VincularPadrinoAcceso] Vinculando padrino ID {} con acceso ID {}", 
	                 padrino != null ? padrino.getId() : "null", acceso.getId());
	        acceso.setPadrino(padrino);
	        acceso.setRol(Rol.PADRINO);
	        acceso = accesoRepository.save(acceso);
	        log.info("[AccesoService][VincularPadrinoAcceso] Acceso vinculado y guardado con éxito. Acceso ID: {}", acceso.getId());
	    } else {
	        log.warn("[AccesoService][VincularPadrinoAcceso] Acceso recibido es null, no se puede vincular padrino.");
	    }
	    return acceso;
	}


}
