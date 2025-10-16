package com.misa.protectora.controllers;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/admin/animales")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class ForwardController {

	@RequestMapping(value = "/{path:[^.]*}/**")
	public String forward(@PathVariable String path) {
		log.info("Forwarding request for path: " + path);
		return "forward:/index.html";
	}

}
