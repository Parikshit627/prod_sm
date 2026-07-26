package com.insuretech.survey.config;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.insuretech.survey.model.ResponseModel;

//@FeignClient(name = "FILESSTORAGE-SERVICE", fallback = FileSystemServiceFallback.class)
public interface FileSystemService {

	@PostMapping("/restore/deleteFileByReferenceNoAndUid")
	ResponseModel deleteFileByReferenceNoAndUid(@RequestParam("uuid") String uuid,
			@RequestParam("referenceNo") String referenceNo, @RequestParam("uploadType") String uploadType);

}
