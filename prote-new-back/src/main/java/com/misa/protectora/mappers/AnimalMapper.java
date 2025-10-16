package com.misa.protectora.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.misa.protectora.entities.Animal;
import com.misa.protectora.models.AnimalDTO;

@Mapper(componentModel = "spring", uses = {ApadrinamientoMapper.class})
public interface AnimalMapper {

    @Mapping(target = "edad", expression = "java(animal.getEdad())")
    @Mapping(target = "rangoEdad", expression = "java(animal.getRangoEdad())")
    @Mapping(target = "necesidades", expression = "java(animal.getNecesidades())")
    @Mapping(target = "otros", expression = "java(animal.getOtros())")
    AnimalDTO toDto(Animal animal);
}



