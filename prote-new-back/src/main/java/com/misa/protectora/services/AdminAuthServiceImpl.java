package com.misa.protectora.services;


import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.misa.protectora.configuration.AccesoUserDetails;
import com.misa.protectora.configuration.Rol;
import com.misa.protectora.entities.Acceso;
import com.misa.protectora.models.LoginAdminRequest;
import com.misa.protectora.models.TokenResponse;
import com.misa.protectora.repositories.AccesoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminAuthServiceImpl implements AdminAuthService {

    private final AccesoRepository accesoRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final LogUtilsService logUtilsService;

    public TokenResponse login(LoginAdminRequest request) {

        String email = request.getEmail().trim().toLowerCase();
        String emailOfuscado = logUtilsService.ofuscarEmail(email);
        log.info("[AdminAuthService][Login] Intentando login para el email: {}", emailOfuscado);

        Acceso acceso = accesoRepository.obtenerPorEmail(email);

        if (acceso == null) {
            log.warn("[AdminAuthService][Login] No se encontró ninguna cuenta para el email: {}", emailOfuscado);
            return null;
        }

        if (acceso.getRol() != Rol.ADMIN) {
            log.warn("[AdminAuthService][Login] Acceso denegado. El usuario con email {} no tiene rol de ADMIN (rol actual: {}).", emailOfuscado, acceso.getRol());
            return null;
        }

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
            log.info("[AdminAuthService][Login] Autenticación exitosa para el email: {}", emailOfuscado);
        } catch (AuthenticationException e) {
            log.warn("[Login][Admin] Autenticación fallida para el email: {}", emailOfuscado);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas");
        }

        UserDetails accesoUserDetails = AccesoUserDetails.builder().acceso(acceso).build();
        String token = jwtService.getToken(accesoUserDetails);
        log.debug("[AdminAuthService][Login] Token JWT generado para el email: {}", emailOfuscado); // No mostrar el token en el log

        return TokenResponse.builder()
            .token(token)
            .build();
    }
    

}

