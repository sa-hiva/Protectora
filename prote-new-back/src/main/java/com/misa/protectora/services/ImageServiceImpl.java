package com.misa.protectora.services;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.util.Base64;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;

import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.FileImageOutputStream;

import org.springframework.stereotype.Service;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.entities.Foto;

import jakarta.servlet.ServletContext;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;

@Slf4j
@Service
public class ImageServiceImpl implements ImageService {

	private static final String IMGS = "imgs/";
	// Configuración
	private static final int MAX_WIDTH = 1200; // Ancho máximo
	private static final int MAX_HEIGHT = 800; // Alto máximo
	private static final float QUALITY = 0.85f; // Calidad WebP (0.0 - 1.0)
	private static final String UPLOADS_ROUTE = "imgs/animales/"; // Carpeta principal
	private String uploadsDir = null;

	public ImageServiceImpl(ServletContext servletContext) {
		uploadsDir = servletContext.getRealPath("/imgs");
	}

	@Override
	public Animal convertirImagenes(String[] imagenesFront, Animal animal) throws IOException {
	    Long idAnimal = animal.getId();
	    String fotoPrSrc = animal.getFotoPrincipal().getSrc();
	    Set<Foto> fotos = new HashSet<>();
	    Set<String> fotosServidor = new HashSet<>();
	    Set<String> fotosBase64 = new HashSet<>();

	    log.info("[ImageService][ConvertirImagenes] Iniciando procesamiento de imágenes para el animal ID: {}", idAnimal);

	    for (String fotoFront : imagenesFront) {
	        if (fotoFront.startsWith(IMGS)) {
	            fotosServidor.add(fotoFront);
	            fotos.add(Foto.builder()
	                .animal(animal)
	                .src(fotoFront)
	                .alt("foto de " + animal.getNombre())
	                .build());
	        } else {
	            fotosBase64.add(fotoFront);
	        }
	    }

	    log.debug("[ImageService][ConvertirImagenes] Detectadas {} imágenes del servidor y {} en base64 para el animal ID: {}",
	              fotosServidor.size(), fotosBase64.size(), idAnimal);

	    if (fotoPrSrc.startsWith(IMGS)) {
	        fotosServidor.add(fotoPrSrc);
	        log.debug("[ImageService][ConvertirImagenes] La foto principal ya existe en el servidor: {}", fotoPrSrc);
	    }

	    File animalDir = prepararDirectorio(idAnimal, fotosServidor);

	    if (!fotoPrSrc.startsWith(IMGS)) {
	        log.debug("[ImageService][ConvertirImagenes] La foto principal viene en base64, se va a convertir.");
	        fotoPrSrc = convertirImagen(fotoPrSrc, idAnimal, animalDir);
	        animal.getFotoPrincipal().setSrc(fotoPrSrc);
	        log.debug("[ImageService][ConvertirImagenes] Foto principal convertida y asignada: {}", fotoPrSrc);
	    } else {
	        fotosServidor.remove(fotoPrSrc); // evitar duplicado al final
	    }

	    for (String foto64 : fotosBase64) {
	        String fotoSrc = convertirImagen(foto64, idAnimal, animalDir);
	        fotos.add(Foto.builder()
	            .animal(animal)
	            .src(fotoSrc)
	            .alt("foto de " + animal.getNombre())
	            .build());
	        log.debug("[ImageService][ConvertirImagenes] Imagen base64 convertida a: {}", fotoSrc);
	    }

	    animal.setFotos(fotos);

	    log.info("[ImageService][ConvertirImagenes] Procesamiento finalizado para el animal ID: {}. Total imágenes procesadas: {}", 
	             idAnimal, fotos.size());

	    return animal;
	}

@Override
	public File prepararDirectorio(Long idAnimal, Set<String> fotos) {
		String animalDirPath = uploadsDir + "/animales/" + idAnimal;
		File animalDir = new File(animalDirPath);

		if (!animalDir.exists()) {
			log.info("[ImageService][PrepararDirectorio] No existía el directorio para el animal ID {}. Creándolo en la ruta: {}", idAnimal, animalDirPath);
			animalDir.mkdirs(); 
			return animalDir;
		}
		
			// Si la carpeta ya existe, borrar todas las imágenes dentro
			File[] files = animalDir.listFiles();
			if (files != null) {
				for (File file : files) {
					String rutaRelativa = UPLOADS_ROUTE + idAnimal + "/" + file.getName();
		            if (file.isFile() && !fotos.contains(rutaRelativa)) {
					    try {
							Files.delete(file.toPath());
							log.debug("[ImageService][PrepararDirectorio] Imagen eliminada: {}", rutaRelativa);
						} catch (IOException e) {
							log.error("[ImageService][PrepararDirectorio] No se pudo borrar el archivo: {}. Causa: {}", file.getAbsolutePath(), e.getMessage(), e);
						}
					}
				}
			}
		return animalDir;
	}

	private String convertirImagen(String base64Image, Long idAnimal, File animalDir) throws IOException {
	    String url = null;

	    try {
	        log.debug("[ImageService][ConvertirImagen] Iniciando conversión de imagen para animal ID: {}", idAnimal);

	        // 1️ Decodificar Base64
	        byte[] decodedBytes = Base64.getDecoder().decode(base64Image.split(",")[1]);

	        // 2️ Convertir a BufferedImage
	        ByteArrayInputStream bais = new ByteArrayInputStream(decodedBytes);
	        BufferedImage originalImage = ImageIO.read(bais);
	        if (originalImage == null) {
	            log.error("[ImageService][ConvertirImagen] La imagen decodificada es inválida (no se pudo leer).");
	            throw new IOException("La imagen no pudo ser leída");
	        }

	        log.debug("[ImageService][ConvertirImagen] Imagen cargada correctamente. Tamaño original: {}x{}", 
	                  originalImage.getWidth(), originalImage.getHeight());

	        // 3️ Redimensionar
	        BufferedImage resizedImage = Thumbnails.of(originalImage)
	            .size(MAX_WIDTH, MAX_HEIGHT)
	            .asBufferedImage();

	        log.debug("[ImageService][ConvertirImagen] Imagen redimensionada a: {}x{}", 
	                  resizedImage.getWidth(), resizedImage.getHeight());

	        // 4️ Nombre único
	        String fileName = "foto" + System.currentTimeMillis() + ".webp";
	        File outputFile = new File(animalDir, fileName);

	        // 5️ Guardar como WebP
	        guardarComoWebP(resizedImage, outputFile);

	        // 6️ Generar URL
	        url = UPLOADS_ROUTE + idAnimal + "/" + fileName;

	        log.info("[ImageService][ConvertirImagen] Imagen convertida y guardada correctamente en: {}", url);

	    } catch (IOException e) {
	        log.error("[ImageService][ConvertirImagen] Error al procesar la imagen del animal ID {}: {}", 
	                  idAnimal, e.getMessage());
	        throw new IOException("Error al procesar la imagen: " + e.getMessage(), e);
	    }

	    return url;
	}

	private void guardarComoWebP(BufferedImage image, File file) throws IOException {
	    log.debug("[ImageService][GuardarComoWebP] Iniciando guardado de imagen en formato WebP: {}", file.getAbsolutePath());

	    // Buscar un escritor para WebP
	    Iterator<ImageWriter> escritores = ImageIO.getImageWritersByFormatName("webp");
	    if (!escritores.hasNext()) {
	        log.error("[ImageService][GuardarComoWebP] No se encontró un escritor compatible con WebP");
	        throw new IOException("No se encontró un escritor para WebP");
	    }
	    ImageWriter escritor = escritores.next();

	    // Configurar la compresión
	    ImageWriteParam parametros = escritor.getDefaultWriteParam();

	    if (parametros.canWriteCompressed()) {
	        parametros.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);

	        String[] tiposCompresion = parametros.getCompressionTypes();
	        if (tiposCompresion != null && tiposCompresion.length > 0) {
	            parametros.setCompressionType(tiposCompresion[0]);
	        } else {
	            log.error("[ImageService][GuardarComoWebP] No se encontró un tipo de compresión válido para WebP");
	            throw new IOException("No se encontró un tipo de compresión válido");
	        }

	        parametros.setCompressionQuality(QUALITY);
	        log.debug("[ImageService][GuardarComoWebP] Compresión configurada: tipo={}, calidad={}", tiposCompresion[0], QUALITY);
	    } else {
	        log.error("[ImageService][GuardarComoWebP] El escritor no soporta compresión para WebP");
	        throw new IOException("La compresión no está soportada para WebP");
	    }

	    // Guardar la imagen
	    try (FileImageOutputStream salida = new FileImageOutputStream(file)) {
	        escritor.setOutput(salida);
	        escritor.write(null, new javax.imageio.IIOImage(image, null, null), parametros);
	        log.info("[ImageService][GuardarComoWebP] Imagen guardada correctamente en: {}", file.getName());
	    } catch (IOException e) {
	        log.error("[ImageService][GuardarComoWebP] Error al guardar la imagen WebP: {}", e.getMessage());
	        throw e;
	    } finally {
	        escritor.dispose();
	    }
	}
	


}
