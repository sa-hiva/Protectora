package com.misa.protectora.services;

import org.springframework.stereotype.Service;

@Service
public class LogUtilsServiceImpl implements LogUtilsService{
	
	@Override
	public String ofuscarEmail(String email) {
		if (email == null || !email.contains("@")) return "email_invalido";

		String[] partes = email.split("@");
		String nombre = partes[0];
		String dominio = partes[1];

		if (nombre.length() <= 2) {
			return "***@" + dominio;
		} else {
			return nombre.charAt(0) + "****" + nombre.charAt(nombre.length() - 1) + "@" + dominio;
		}
	}
	
	@Override
	public String ofuscarTexto(String texto) {
	    if (texto == null || texto.isBlank()) {
	        return "*";
	    }
	    texto = texto.trim();

	    int length = texto.length();

	    if (length == 1) {
	        return "*";
	    } else if (length == 2) {
	        return texto.charAt(0) + "*";
	    } else {
	        return texto.charAt(0)
	            + "*".repeat(length - 2)
	            + texto.charAt(length - 1);
	    }
	}


}
