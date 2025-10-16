package com.misa.protectora.configuration;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.misa.protectora.entities.Acceso;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccesoUserDetails implements UserDetails{
	
	private static final long serialVersionUID = 1L;
	
	private transient  Acceso acceso;

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return  List.of(new SimpleGrantedAuthority((acceso.getRol().name())));
	}

	@Override
	public String getPassword() {
		return acceso.getPassword() == null ? "" : acceso.getPassword();
	}

	@Override
	public String getUsername() {
		return acceso.getEmail();
	}
	
	@Override
	public boolean isAccountNonExpired() {
	    return true;
	}

	@Override
	public boolean isAccountNonLocked() {
	    return true;
	}

	@Override
	public boolean isCredentialsNonExpired() {
	    return true;
	}

	@Override
	public boolean isEnabled() {
	    return true;
	}


}
