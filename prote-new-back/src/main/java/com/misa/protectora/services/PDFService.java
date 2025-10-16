package com.misa.protectora.services;

import java.io.IOException;

import com.misa.protectora.entities.Solicitud;

public interface PDFService {

	default byte[] generarPdfDeSolicitud(Solicitud solicitud) throws IOException {
		throw new ServiceException("NO IMPLEMENTADO");
	}

}
