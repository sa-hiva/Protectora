package com.misa.protectora.services;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.misa.protectora.configuration.AccesoUserDetails;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.repositories.AccesoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccesoUserDetailsServiceImpl implements UserDetailsService{
	
	private final AccesoRepository accesoRepository;
	private final LogUtilsService logUtilsService;

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
	    log.info("[AccesoUserDetailsService][loadUserByUsername] Intentando cargar usuario con email: {}", logUtilsService.ofuscarEmail(username));

	    Acceso acceso = accesoRepository.obtenerPorEmail(username);
	    if (acceso == null) {
	        log.warn("[AccesoUserDetailsService][loadUserByUsername] Usuario no encontrado con email: {}", logUtilsService.ofuscarEmail(username));
	        throw new UsernameNotFoundException("Usuario no encontrado con email: " + username);
	    }

	    log.info("[AccesoUserDetailsService][loadUserByUsername] Usuario encontrado: {} (ID: {})", logUtilsService.ofuscarEmail(acceso.getEmail()), acceso.getId());
	    return new AccesoUserDetails(acceso);
	}


}