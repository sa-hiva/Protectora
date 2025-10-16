package com.misa.protectora.services;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Map;

import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.activation.DataSource;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.util.ByteArrayDataSource;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final LogUtilsService logUtilsService;

    @Override
    public void enviarEmail(String destinatario, String asunto, String mensaje) {
        try {
            log.info("[EmailService][enviarEmail] Preparando email para destinatario={}", destinatario);

            MimeMessage email = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(email, true, "UTF-8");

            helper.setTo(destinatario);
            helper.setSubject(asunto);
            helper.setText(mensaje, true); // true porque es HTML

            mailSender.send(email);

            log.info("[EmailService][enviarEmail] Email enviado exitosamente a {}", logUtilsService.ofuscarEmail(destinatario));
        } catch (MessagingException e) {
            log.error("[EmailService][enviarEmail] Error enviando email a {}: {}", logUtilsService.ofuscarEmail(destinatario), e.getMessage(), e);
        }
    }

    @Override
    public void enviarEmailConPDF(String destinatario, String asunto, String mensaje, byte[] pdfSolicitud)
            throws MessagingException {
        log.info("[EmailService][enviarEmailConPDF] Preparando email con PDF para destinatario={}", logUtilsService.ofuscarEmail(destinatario));

        MimeMessage email = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(email, true);

        helper.setTo(destinatario);
        helper.setSubject(asunto);
        helper.setText(mensaje, true);

        DataSource pdfAttachment = new ByteArrayDataSource(pdfSolicitud, "application/pdf");
        helper.addAttachment("Solicitud de Adopción.pdf", pdfAttachment);

        mailSender.send(email);

        log.info("[EmailService][enviarEmailConPDF] Email con PDF enviado exitosamente a {}", destinatario);
    }

    @Override
    public String cargarPlantillaHtml(String nombreArchivo) throws IOException {
        log.debug("[EmailService][cargarPlantillaHtml] Cargando plantilla HTML: {}", nombreArchivo);
        return cargarPlantillaHtmlConDatos(nombreArchivo, null);
    }

    @Override
    public String cargarPlantillaHtmlConDatos(String nombreArchivo, Map<String, String> datos) throws IOException {
        log.debug("[EmailService][cargarPlantillaHtmlConDatos] Cargando plantilla HTML: {} con datos: {}", nombreArchivo);

        ClassPathResource resource = new ClassPathResource("templates/" + nombreArchivo);
        String contenido = new String(Files.readAllBytes(resource.getFile().toPath()), StandardCharsets.UTF_8);

        if (datos != null) {
            for (Map.Entry<String, String> entry : datos.entrySet()) {
                contenido = contenido.replace("{{" + entry.getKey() + "}}", entry.getValue());
            }

            if (contenido.contains("{{")) {
                log.warn("[EmailService][cargarPlantillaHtmlConDatos] Advertencia: Hay placeholders sin reemplazar en plantilla '{}'. Datos recibidos: {}", nombreArchivo);
            }
        }

        log.debug("[EmailService][cargarPlantillaHtmlConDatos] Plantilla procesada correctamente: {}", nombreArchivo);

        return contenido;
    }
}
