package com.misc.fire.controller;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.misc.fire.model.FireReportRequestModel;
import com.misc.fire.service.FireReportService;
import com.misc.helper.Utils;
import com.misc.model.ResponseModel;

@RestController
@RequestMapping("/fire/report")
public class FireReportController {

    @Autowired
    private FireReportService fireReportService;

    @GetMapping("/readiness/{intimationGenId}")
    public ResponseModel readiness(@PathVariable Long intimationGenId) {
        return fireReportService.readiness(intimationGenId);
    }

    @PostMapping("/generate")
    public ResponseModel generate(@RequestBody FireReportRequestModel request) {
        return fireReportService.generate(request);
    }

    @PostMapping("/section")
    public ResponseModel generateSection(@RequestBody FireReportRequestModel request) {
        return fireReportService.generateSection(request);
    }

    @GetMapping("/latest/{intimationGenId}")
    public ResponseModel latest(@PathVariable Long intimationGenId) {
        return fireReportService.latest(intimationGenId);
    }

    @GetMapping("/download/{intimationGenId}")
    public ResponseModel download(@PathVariable Long intimationGenId) {
        return fireReportService.downloadLatest(intimationGenId);
    }

    @PostMapping("/finalize/{intimationGenId}")
    public ResponseModel finalizeCase(@PathVariable Long intimationGenId,
                                      @RequestParam(required = false) String actor) {
        return fireReportService.finalizeCase(intimationGenId, actor);
    }

    @GetMapping("/sections/{intimationGenId}")
    public ResponseModel listSectionReports(@PathVariable Long intimationGenId) {
        return fireReportService.listSectionReports(intimationGenId);
    }

    @PostMapping("/html-to-pdf-batch")
    @SuppressWarnings("unchecked")
    public ResponseModel htmlToPdfBatch(@RequestBody Map<String, Object> body) {
        ResponseModel response = new ResponseModel();
        try {
            Object pagesObj = body != null ? body.get("pages") : null;
            if (!(pagesObj instanceof java.util.List) || ((java.util.List<?>) pagesObj).isEmpty()) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("pages are required");
                return response;
            }
            java.util.List<String> htmls = new java.util.ArrayList<>();
            java.util.List<String> names = new java.util.ArrayList<>();
            java.util.List<Boolean> landscapes = new java.util.ArrayList<>();
            for (Object item : (java.util.List<?>) pagesObj) {
                if (item instanceof Map) {
                    Map<String, Object> page = (Map<String, Object>) item;
                    htmls.add(page.get("html") != null ? String.valueOf(page.get("html")) : "");
                    names.add(page.get("filename") != null ? String.valueOf(page.get("filename")) : "report.html");
                    landscapes.add(Boolean.TRUE.equals(page.get("landscape")));
                }
            }
            java.util.List<byte[]> pdfs = new Utils().generatePdfFromHtmlBatch(htmls, names, landscapes);
            if (pdfs.size() != htmls.size()) {
                response.setHttpStatus(HttpStatus.FAILED_DEPENDENCY);
                response.setMessage("Unable to convert all pages to PDF");
                return response;
            }
            java.util.List<String> encoded = new java.util.ArrayList<>();
            for (byte[] pdf : pdfs) {
                encoded.add(Base64.getEncoder().encodeToString(pdf));
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("PDF batch generated successfully");
            response.setData(encoded);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to convert HTML batch: " + e.getLocalizedMessage());
        }
        return response;
    }

    @PostMapping("/html-to-pdf")
    public ResponseModel htmlToPdf(@RequestBody Map<String, Object> body) {
        ResponseModel response = new ResponseModel();
        try {
            String html = body != null && body.get("html") != null
                    ? String.valueOf(body.get("html")) : "";
            if (html.isBlank()) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("html is required");
                return response;
            }
            java.util.List<byte[]> pdfList = new Utils().generatePdfFromHtmlBatch(
                    java.util.Collections.singletonList(html),
                    java.util.Collections.singletonList("report.html"),
                    java.util.Collections.singletonList(false));
            if (pdfList == null || pdfList.isEmpty() || pdfList.get(0) == null) {
                response.setHttpStatus(HttpStatus.FAILED_DEPENDENCY);
                response.setMessage("Unable to convert HTML to PDF");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("PDF generated successfully");
            response.setData(Base64.getEncoder().encodeToString(pdfList.get(0)));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to convert HTML to PDF: " + e.getLocalizedMessage());
        }
        return response;
    }
}

