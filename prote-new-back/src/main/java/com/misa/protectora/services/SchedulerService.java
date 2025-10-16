package com.misa.protectora.services;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class SchedulerService {
	
	private final SolicitudService solicitudService;
	
	private final AnimalService animalService;
	
	private final LogroService logroService;
	
	@Scheduled(cron = "0 0 3 * * *")
	public void archivarSolicitudesAntiguas() {
	    log.info("[Scheduler] Ejecutando tarea programada: archivarSolicitudesAntiguas");
	    solicitudService.archivarSolicitudesAntiguas();
	}

	@Scheduled(cron = "0 0 3 * * *")
	public void retirarAnimalesAdoptados() {
	    log.info("[Scheduler] Ejecutando tarea programada: retirarAnimalesAdoptados");
	    animalService.retirarAnimalesAdoptados();
	}

	@Scheduled(cron = "0 0 20 31 10 *")
	public void logroHalloween() {
	    log.info("[Scheduler] Ejecutando tarea programada: otorgar logro de Halloween");
	    logroService.otorgarLogroFecha("halloween");
	}

	@Scheduled(cron = "0 0 8 25 12 *")
	public void logroNavidad() {
	    log.info("[Scheduler] Ejecutando tarea programada: otorgar logro de Navidad");
	    logroService.otorgarLogroFecha("navidad");
	}

	@Scheduled(cron = "0 0 20 14 2 *")
	public void logroSanValentin() {
	    log.info("[Scheduler] Ejecutando tarea programada: otorgar logro de San Valentín");
	    logroService.otorgarLogroFecha("san valentin");
	}



}
