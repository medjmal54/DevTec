package com.devtec.gestion_stages;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class GestionStagesApplication {

	public static void main(String[] args) {
		SpringApplication.run(GestionStagesApplication.class, args);
	}

}
