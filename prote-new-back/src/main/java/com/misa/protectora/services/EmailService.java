package com.misa.protectora.services;

import java.io.IOException;
import java.util.Map;

import jakarta.mail.MessagingException;

public interface EmailService {

	default void enviarEmail(String destinatario, String asunto, String mensaje){
		throw new ServiceException("NO IMPLEMENTADO");
	}
	
	default void enviarEmailConPDF(String destinatario, String asunto, String mensaje, byte[] pdfSolicitud) throws MessagingException{
		throw new ServiceException("NO IMPLEMENTADO");
	}


	default String cargarPlantillaHtml(String nombreArchivo) throws IOException{
		throw new ServiceException("NO IMPLEMENTADO");
	}

	default String cargarPlantillaHtmlConDatos(String nombreArchivo, Map<String, String> datos) throws IOException{
		throw new ServiceException("NO IMPLEMENTADO");	
	}
	
}
