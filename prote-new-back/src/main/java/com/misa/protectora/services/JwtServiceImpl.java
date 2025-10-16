package com.misa.protectora.services;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class JwtServiceImpl implements JwtService{

    @Value("${jwt.secret.key}")
    private String secretKey;

    private SecretKey getKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    @Override
    public String getToken(UserDetails acceso) {
        Map<String, Object> extraClaims = new HashMap<>();
        acceso.getAuthorities().stream().findFirst()
              .ifPresent(authority -> extraClaims.put("rol", authority.getAuthority()));


        log.info("[JwtService][getToken] Generando token para usuario: {}", acceso.getUsername());
        return getToken(extraClaims, acceso);
    }

    private String getToken(Map<String, Object> extraClaims, UserDetails acceso) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + 1000 * 60 );

        JwtBuilder builder = Jwts.builder()
            .header()
                .add("typ", "JWT")
            .and()
            .claims()
                .add(extraClaims)
                .subject(acceso.getUsername())
                .issuedAt(now)
                .expiration(expiration)
            .and()
            .signWith(getKey(), Jwts.SIG.HS256);

        String token = builder.compact();
        // No loggear token completo para evitar exposición de datos
        log.debug("[JwtService][getToken] Token generado correctamente para usuario: {}", acceso.getUsername());
        return token;
    }

    @Override
    public String getUsernameFromToken(String token) {
        try {
            return getClaim(token, Claims::getSubject);
        } catch (Exception e) {
            log.warn("[JwtService][getUsernameFromToken] Error al extraer username del token: {}", e.getMessage());
            throw e;
        }
    }

    @Override
    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            final String username = getUsernameFromToken(token);
            boolean valid = username.equals(userDetails.getUsername()) && !isTokenExpired(token);
            if (!valid) {
                log.info("[JwtService][isTokenValid] Token inválido para usuario: {}", userDetails.getUsername());
            }
            return valid;
        } catch (Exception e) {
            log.warn("[JwtService][isTokenValid] Excepción al validar token: {}", e.getMessage());
            return false;
        }
    }

    private Claims getAllClaims(String token) {
        try {
            return Jwts.parser()
                       .verifyWith(getKey())
                       .build()
                       .parseSignedClaims(token)
                       .getPayload();
        } catch (Exception e) {
            log.warn("[JwtService][getAllClaims] Error al parsear claims del token: {}", e.getMessage());
            throw e;
        }
    }

    @Override
    public <T> T getClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Date getExpiration(String token) {
        return getClaim(token, Claims::getExpiration);
    }

    private boolean isTokenExpired(String token) {
        boolean expired = getExpiration(token).before(new Date());
        if (expired) {
            log.info("[JwtService][isTokenExpired] Token expirado.");
        }
        return expired;
    }
}

