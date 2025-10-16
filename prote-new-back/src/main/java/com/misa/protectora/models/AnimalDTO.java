package com.misa.protectora.models;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Objects;
import java.util.Set;

import com.misa.protectora.entities.Foto;
import com.misa.protectora.entities.New;

public record AnimalDTO(
    Long id,
    String nombre,
    String especie,
    String raza,
    String size,
    String descripcion,
    String sexo,
    Boolean esterilizado,
    LocalDate fechaNacimiento,
    LocalDate fechaEntrada,
    String actividad,
    Boolean necesitaPadrinos,
    Boolean necesitaFamilia,
    Boolean necesidadesEspeciales,
    String necesidadesEspecialesTexto,
    Boolean licencia,
    Foto fotoPrincipal,
    Set<Foto> fotos,
    Set<ApadrinamientoPublicoDTO> apadrinamientos,
    Set<New> news,
    String edad,
    String rangoEdad,
    String[] necesidades,
    String[] otros,
    LocalDate fechaAdopcion
) {

	@Override
	public String toString() {
		return "AnimalDTO [id=" + id + ", nombre=" + nombre + ", especie=" + especie + ", raza=" + raza + ", size="
				+ size + ", descripcion=" + descripcion + ", sexo=" + sexo + ", esterilizado=" + esterilizado
				+ ", fechaNacimiento=" + fechaNacimiento + ", fechaEntrada=" + fechaEntrada + ", actividad=" + actividad
				+ ", necesitaPadrinos=" + necesitaPadrinos + ", necesitaFamilia=" + necesitaFamilia
				+ ", necesidadesEspeciales=" + necesidadesEspeciales + ", necesidadesEspecialesTexto="
				+ necesidadesEspecialesTexto + ", licencia=" + licencia + ", fotoPrincipal=" + fotoPrincipal
				+ ", fotos=" + fotos + ", apadrinamientos=" + apadrinamientos + ", news=" + news + ", edad=" + edad
				+ ", rangoEdad=" + rangoEdad + ", necesidades=" + Arrays.toString(necesidades) + ", otros="
				+ Arrays.toString(otros) + ", fechaAdopcion=" + fechaAdopcion + "]";
	}

	@Override
	public int hashCode() {
		final int prime = 31;
		int result = 1;
		result = prime * result + Arrays.hashCode(necesidades);
		result = prime * result + Arrays.hashCode(otros);
		result = prime * result + Objects.hash(actividad, apadrinamientos, descripcion, edad, especie, esterilizado,
				fechaAdopcion, fechaEntrada, fechaNacimiento, fotoPrincipal, fotos, id, licencia, necesidadesEspeciales,
				necesidadesEspecialesTexto, necesitaFamilia, necesitaPadrinos, news, nombre, rangoEdad, raza, sexo,
				size);
		return result;
	}

	@Override
	public boolean equals(Object obj) {
		if (this == obj)
			return true;
		if (obj == null)
			return false;
		if (getClass() != obj.getClass())
			return false;
		AnimalDTO other = (AnimalDTO) obj;
		return Objects.equals(actividad, other.actividad) && Objects.equals(apadrinamientos, other.apadrinamientos)
				&& Objects.equals(descripcion, other.descripcion) && Objects.equals(edad, other.edad)
				&& Objects.equals(especie, other.especie) && Objects.equals(esterilizado, other.esterilizado)
				&& Objects.equals(fechaAdopcion, other.fechaAdopcion)
				&& Objects.equals(fechaEntrada, other.fechaEntrada)
				&& Objects.equals(fechaNacimiento, other.fechaNacimiento)
				&& Objects.equals(fotoPrincipal, other.fotoPrincipal) && Objects.equals(fotos, other.fotos)
				&& Objects.equals(id, other.id) && Objects.equals(licencia, other.licencia)
				&& Arrays.equals(necesidades, other.necesidades)
				&& Objects.equals(necesidadesEspeciales, other.necesidadesEspeciales)
				&& Objects.equals(necesidadesEspecialesTexto, other.necesidadesEspecialesTexto)
				&& Objects.equals(necesitaFamilia, other.necesitaFamilia)
				&& Objects.equals(necesitaPadrinos, other.necesitaPadrinos) && Objects.equals(news, other.news)
				&& Objects.equals(nombre, other.nombre) && Arrays.equals(otros, other.otros)
				&& Objects.equals(rangoEdad, other.rangoEdad) && Objects.equals(raza, other.raza)
				&& Objects.equals(sexo, other.sexo) && Objects.equals(size, other.size);
	}}
