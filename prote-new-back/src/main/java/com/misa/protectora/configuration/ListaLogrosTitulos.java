package com.misa.protectora.configuration;

import java.util.Map;

public class ListaLogrosTitulos {

	private ListaLogrosTitulos() {}

	public static final Map<Long, Integer> LOGROS_TIEMPO = Map.of(
	        1L, 3,
	        2L, 6,
	        3L, 12,
	        4L, 24,
	        5L, 48,
	        6L, 72
	    );

	    public static final Map<Long, Long> LOGROS_APORTACION = Map.ofEntries(
	    	    Map.entry(7L, 3L),
	    	    Map.entry(8L, 20L),
	    	    Map.entry(9L, 45L),
	    	    Map.entry(10L, 75L),
	    	    Map.entry(11L, 120L),
	    	    Map.entry(12L, 200L),
	    	    Map.entry(13L, 300L),
	    	    Map.entry(14L, 400L),
	    	    Map.entry(15L, 500L),
	    	    Map.entry(16L, 650L),
	    	    Map.entry(17L, 800L),
	    	    Map.entry(18L, 1000L)
	    	);

	    public static final Map<Long, Integer> LOGROS_GATO = Map.of(
	        19L, 1,
	        20L, 3,
	        21L, 5,
	        22L, 10
	    );

	    public static final Map<Long, Integer> LOGROS_PERRO = Map.of(
	        23L, 1,
	        24L, 3,
	        25L, 5,
	        26L, 10
	    );
	    
	   public static final Map<String, Long> LOGROS_FECHA = Map.of(
	    	    "halloween", 28L,
	    	    "navidad", 29L,
	    	    "san valentin", 30L
	    	);
	    
	    public static final Map<Integer, String> RAREZAS = Map.of(
	    		1, "Común",
	    		2, "Infrecuente",
	    		3, "Raro",
	    		4, "Épico",
	    		5, "Legendario",
	    		6, "Ultralegendario"
	    		);

	    public static final Map<Integer, String> TITULOS = Map.of(
	    		1, "The Rescuer",
	    		2, "Rescue Hero",
	    		3, "Protector of All Lives",
	    		4, "Furry Friend Guardian",
	    		5, "Guardian of The Forgotten",
	    		6, "The Rememberer"
	    );
	    
	}

