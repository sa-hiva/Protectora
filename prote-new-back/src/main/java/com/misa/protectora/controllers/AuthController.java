package com.misa.protectora.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.models.LoginAdminRequest;
import com.misa.protectora.models.ModeloError;
import com.misa.protectora.models.TokenResponse;
import com.misa.protectora.services.AdminAuthService;
import com.misa.protectora.services.LogUtilsService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/public/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

	private final AdminAuthService adminAuthService;
	
	private final LogUtilsService logUtilsService;
	
	
	@PostMapping("/login")
	public ResponseEntity<Object> loginAdmin(@RequestBody LoginAdminRequest request) {
	    TokenResponse response = adminAuthService.login(request);
	    if (response == null) {
	        log.warn("[AuthController][LoginAdmin] Intento fallido de login admin con usuario: {}", logUtilsService.ofuscarTexto(request.getEmail()));
	        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
	            .body(ModeloError.builder().causa("Credenciales inválidas o no autorizado").build());
	    }
	    return ResponseEntity.ok(response);
	}


}
