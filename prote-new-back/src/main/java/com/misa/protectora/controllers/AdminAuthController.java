package com.misa.protectora.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misa.protectora.models.ValidUser;

import lombok.RequiredArgsConstructor;
import lombok.extern.java.Log;

@Log
@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class AdminAuthController {



	@GetMapping("/validarAdminDesdeJWT")
	public ResponseEntity<Object> validarAdminDesdeJWT(Authentication authentication) {
		return ResponseEntity.ok(ValidUser.builder().userValid(true).build());
		}
}
