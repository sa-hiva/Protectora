package com.misa.protectora.services;

import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class EventBusService<T> {

    private final Map<String, CompletableFuture<T>> waitingMap = new ConcurrentHashMap<>();

    // 🔹 Llamado desde el controlador para esperar 
    public CompletableFuture<T> waitFor(String suscripcionId) {
        log.debug("[EventBusService][waitFor] Esperando respuesta para suscripcionId={}", suscripcionId);
        return waitingMap.computeIfAbsent(suscripcionId, key -> new CompletableFuture<>());
    }

    // 🔹 Llamado desde el webhook cuando esté lista la respuesta
    public void complete(String suscripcionId, T t) {
        CompletableFuture<T> future = waitingMap.remove(suscripcionId);
        if (future != null) {
            future.complete(t);
            log.info("[EventBusService][complete] Completado Future para suscripcionId={}", suscripcionId);
        } else {
            log.warn("[EventBusService][complete] No se encontró Future para suscripcionId={}. Tipo: {}", suscripcionId, t.getClass().getSimpleName());
        }
    }

    // 🔹 Opcional: Cancelar/limpiar si es necesario
    public void cancel(String suscripcionId) {
        CompletableFuture<T> future = waitingMap.remove(suscripcionId);
        if (future != null) {
            future.cancel(true);
            log.info("[EventBusService][cancel] Future cancelado para suscripcionId={}", suscripcionId);
        } else {
            log.warn("[EventBusService][cancel] No había Future activo para cancelar para suscripcionId={}", suscripcionId);
        }
    }
}
