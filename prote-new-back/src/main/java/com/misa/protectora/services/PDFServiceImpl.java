package com.misa.protectora.services;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.StringWriter;
import java.time.format.DateTimeFormatter;
import java.util.Properties;

import org.apache.velocity.VelocityContext;
import org.apache.velocity.app.VelocityEngine;
import org.springframework.stereotype.Service;

import com.misa.protectora.entities.Solicitud;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class PDFServiceImpl implements PDFService {


    private final VelocityEngine velocityEngine;

    public PDFServiceImpl() {
        Properties properties = new Properties();
        properties.setProperty("resource.loaders", "class");
        properties.setProperty("resource.loader.class.class", "org.apache.velocity.runtime.resource.loader.ClasspathResourceLoader");
        this.velocityEngine = new VelocityEngine(properties);
    }

    @Override
    public byte[] generarPdfDeSolicitud(Solicitud solicitud) throws IOException {
        log.info("[PDFService][GenerarPdfDeSolicitud] Generando PDF para solicitud con número: {}", solicitud.getNumeroSolicitud());

        try {
            // Paso 1: Generar el HTML con los datos proporcionados
            String html = generarHtmlSolicitud(solicitud);

            // Paso 2: Convertir ese HTML en un PDF
            return generarPdfDesdeHtml(html);
        } catch (Exception e) {
            log.error("[PDFService][GenerarPdfDeSolicitud] Error al generar el PDF para la solicitud: {}", solicitud.getNumeroSolicitud(), e);
            throw e;
        }
    }

    // Crear el HTML
    private String generarHtmlSolicitud(Solicitud solicitud) {
        log.debug("[PDFService][GenerarHtmlSolicitud] Renderizando plantilla HTML para solicitud número: {}", solicitud.getNumeroSolicitud());

        VelocityContext context = new VelocityContext();
        context.put("solicitud", solicitud);

        // Formatear la fecha antes de pasarla a Velocity
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String fechaFormateada = solicitud.getFechaSolicitud().format(formatter);

        context.put("fechaFormateada", fechaFormateada);

        StringWriter writer = new StringWriter();
        try {
            velocityEngine.getTemplate("templates/solicitud.vm", "UTF-8").merge(context, writer);
        } catch (Exception e) {
            log.error("[PDFService][GenerarHtmlSolicitud] Error al renderizar plantilla Velocity para solicitud número: {}", solicitud.getNumeroSolicitud(), e);
        }

        return writer.toString();
    }

    // Crear un PDF basándose en un HTML
    private byte[] generarPdfDesdeHtml(String html) throws IOException {
        log.debug("[PDFService][GenerarPdfDesdeHtml] Iniciando conversión de HTML a PDF.");

        ByteArrayOutputStream pdfOutputStream = new ByteArrayOutputStream();
        PdfRendererBuilder builder = new PdfRendererBuilder();

        try {
            builder.withHtmlContent(html, "file:///");
            builder.toStream(pdfOutputStream);
            builder.run();
        } catch (Exception e) {
            log.error("[PDFService][GenerarPdfDesdeHtml] Error durante la generación del PDF.", e);
            throw new IOException("Error al generar el PDF desde HTML", e);
        }

        log.debug("[PDFService][GenerarPdfDesdeHtml] PDF generado correctamente.");
        return pdfOutputStream.toByteArray();
    }
}
