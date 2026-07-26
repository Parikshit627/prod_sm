package com.cloudgateway.gateway.contoller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HystrixController {
		
		@GetMapping("/userfallbackmethod")
		public String getUserFallbackMthod() {
			return "user service is down";
		}
		
		@GetMapping("/contactfallbackmethod")
		public String getContactFallbackMthod() {
			return "contact service is down";
		}

}
