package com.misc.fire.serviceImpl;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import java.io.ByteArrayOutputStream;
import java.sql.Timestamp;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import javax.imageio.ImageIO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.misc.common.model.MiscIntimationSnapshot;
import com.misc.common.service.MiscIntimationGateway;
import com.misc.entity.FinalDocumentSubmission;
import com.misc.entity.Registered;
import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.CompanyRegistered;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.model.FireReadinessModel;
import com.misc.fire.model.FireReportRequestModel;
import com.misc.fire.model.FireReportResponseModel;
import com.misc.fire.report.FireLetterheadService;
import com.misc.fire.report.FireReportData;
import com.misc.fire.report.FireReportHtmlBuilder;
import com.misc.fire.report.FireReportHtmlBuilder.TocEntry;
import com.misc.fire.report.FireReportPdfRenderer;
import com.misc.fire.report.FireReportReadinessService;
import com.misc.fire.repo.CompanyRegisteredRepo;
import com.misc.fire.repo.FireAssessmentRepo;
import com.misc.fire.repo.FireAssessmentSheetRepo;
import com.misc.fire.repo.FireCaseAnswerRepo;
import com.misc.fire.repo.FireCaseRepo;
import com.misc.fire.repo.FireConclusionRepo;
import com.misc.fire.repo.FireFieldSurveyDetailsRepo;
import com.misc.fire.service.FireReportService;
import com.misc.fire.service.FireSurveyService;
import com.misc.helper.FileSystem;
import com.misc.model.ApacheModel;
import com.misc.model.ResponseModel;
import com.misc.fire.repo.FireAboutClaimRepo;
import com.misc.fire.repo.FireAboutLossLorRepo;
import com.misc.fire.repo.FireAboutLossRepo;
import com.misc.fire.repo.FireAboutPolicyRepo;
import com.misc.repo.FinalDocumentSubmissionRepo;
import com.misc.repo.RegisteredRepo;

@Service
public class FireReportServiceImpl implements FireReportService {

    private static final Logger log = LoggerFactory.getLogger(FireReportServiceImpl.class);

    @Autowired
    private FireReportReadinessService readinessService;
    @Autowired
    private FireReportHtmlBuilder htmlBuilder;
    @Autowired
    private FireReportPdfRenderer pdfRenderer;
    @Autowired
    private FireLetterheadService letterheadService;
    @Autowired
    private FireSurveyService fireSurveyService;
    @Autowired
    private FireCaseRepo caseRepo;
    @Autowired
    private FireCaseAnswerRepo answerRepo;
    @Autowired
    private FireAssessmentRepo assessmentRepo;
    @Autowired
    private FireAssessmentSheetRepo assessmentSheetRepo;
    @Autowired
    private FireConclusionRepo conclusionRepo;
    @Autowired
    private FireFieldSurveyDetailsRepo supplementRepo;
    @Autowired
    private FireAboutClaimRepo fireAboutClaimRepo;
    @Autowired
    private FireAboutPolicyRepo fireAboutPolicyRepo;
    @Autowired
    private FireAboutLossRepo fireAboutLossRepo;
    @Autowired
    private FireAboutLossLorRepo fireAboutLossLorRepo;
    @Autowired
    private CompanyRegisteredRepo companyRegisteredRepo;
    @Autowired
    private MiscIntimationGateway intimationGateway;
    @Autowired
    private RegisteredRepo registeredRepo;
    @Autowired
    private FinalDocumentSubmissionRepo finalDocumentSubmissionRepo;
    @Autowired
    private FileSystem fileSystem;

    @Value("${fire.report.letterhead.name:G R INSURANCE}")
    private String fallbackCompanyName;

    @Override
    public ResponseModel readiness(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireReadinessModel readiness = readinessService.evaluate(intimationGenId);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire report readiness computed successfully");
            response.setData(readiness);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to compute readiness: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel generate(FireReportRequestModel request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        boolean draft = request.getMode() != null && "draft".equalsIgnoreCase(request.getMode());
        try {
            if (intimationGateway.find(request.getIntimationGenId()).isEmpty()) {
                response.setHttpStatus(HttpStatus.NOT_FOUND);
                response.setMessage("Intimation not found: " + request.getIntimationGenId());
                return response;
            }
            FireCase fireCase = fireSurveyService.requireCase(request.getIntimationGenId());
            if (request.getCompanyGenId() != null && !request.getCompanyGenId().isBlank()
                    && fireCase.getCompanyGenId() != null
                    && !request.getCompanyGenId().equalsIgnoreCase(fireCase.getCompanyGenId())) {
                response.setHttpStatus(HttpStatus.FORBIDDEN);
                response.setMessage("Company does not match the Fire case");
                return response;
            }
            FireReadinessModel readiness = readinessService.evaluate(request.getIntimationGenId());
            if (!draft && !readiness.isCanGenerateFinal()) {
                response.setHttpStatus(HttpStatus.PRECONDITION_FAILED);
                response.setMessage("Fire case is not ready for final report generation");
                response.setData(readiness);
                return response;
            }
            if (draft && !readiness.isCanGenerateDraft()) {
                response.setHttpStatus(HttpStatus.PRECONDITION_FAILED);
                response.setMessage("Not enough data to generate a draft report");
                response.setData(readiness);
                return response;
            }

            FireReportData data = assemble(request, readiness, fireCase);
            byte[] pdf = render(data, draft);
            String versionName = "Fire_Report_" + sanitize(fireCase.getReferenceNo()) + "_v"
                    + nextVersion(fireCase.getIntimationGenId()) + ".pdf";
            FireReportResponseModel result = store(pdf, versionName, fireCase, request);

            if (!draft) {
                fireCase.setStatus(FireConstants.CASE_STATUS_FINAL);
                fireCase.setSubmitted(true);
                fireCase.setUpdatedAt(new Timestamp(System.currentTimeMillis()));
                fireCase.setUpdatedBy(request.getSurveyorName());
                caseRepo.save(fireCase);

                // Final conclusion status
                fireSurveyService.raiseStatus(
                    fireCase.getIntimationGenId(),
                    FireConstants.STATUS_FIRE_FINAL
                );

                // Report generation status - update after successful DMS save
                fireSurveyService.raiseStatus(
                    fireCase.getIntimationGenId(),
                    FireConstants.STATUS_FIRE_REPORT_SAVED
                );
            }

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage(draft ? "Fire draft report generated successfully"
                    : "Fire report generated successfully");
            response.setData(result);
        } catch (Exception e) {
            log.error("Error generating fire report: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to generate fire report: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel listSectionReports(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = fireSurveyService.requireCase(intimationGenId);
            List<FinalDocumentSubmission> rows = finalDocumentSubmissionRepo
                    .findByCompanyGenIdAndInsurenceGenIdAndUploadType(
                            fireCase.getCompanyGenId(), intimationGenId,
                            FireConstants.UPLOAD_TYPE_REPORT);
            String regAbbreviation = null;
            try {
                Registered registered = registeredRepo.findByCompanyRegGenId(fireCase.getCompanyGenId());
                regAbbreviation = registered != null ? registered.getRegAbbreviation() : null;
            } catch (Exception regError) {
                log.debug("Unable to resolve registration for report files: {}", regError.getMessage());
            }
            List<Map<String, Object>> files = new ArrayList<>();
            Set<String> sectionDocNames = new HashSet<>(java.util.Arrays.asList(
                    "About_claim_report", "About_policy_report", "About_loss_report",
                    "Field_survey_report", "FSR_report", "Assessment_report", "Conclusion_report",
                    "Schedule_report", "Parameters_report", "Cover_page_report", "Check_list_report"));
            for (FinalDocumentSubmission row : rows) {
                if (row.getDocName() == null || !sectionDocNames.contains(row.getDocName())) {
                    continue;
                }
                if (Boolean.TRUE.equals(row.getIsDeleted())) {
                    continue;
                }
                String base64 = fetchBase64(row.getDocUuid(), regAbbreviation,
                        fireCase.getReferenceNo(), FireConstants.UPLOAD_TYPE_REPORT);
                if (base64 == null || base64.isBlank()) {
                    continue;
                }
                Map<String, Object> file = new LinkedHashMap<>();
                file.put("docName", row.getDocName());
                file.put("docType", row.getDocType() != null ? row.getDocType() : "pdf");
                file.put("uploadType", FireConstants.UPLOAD_TYPE_REPORT);
                file.put("docUuid", row.getDocUuid());
                file.put("base64Data", base64);
                if (row.getDocUploadTime() != null) {
                    file.put("docUploadTime", row.getDocUploadTime().toInstant().toString());
                }
                files.add(file);
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire section reports fetched successfully");
            response.setData(files);
        } catch (Exception e) {
            log.error("Error listing Fire section reports for {}: {}", intimationGenId, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to list Fire section reports: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel finalizeCase(Long intimationGenId, String actor) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = fireSurveyService.requireCase(intimationGenId);
            fireCase.setStatus(FireConstants.CASE_STATUS_FINAL);
            fireCase.setSubmitted(true);
            fireCase.setUpdatedAt(new Timestamp(System.currentTimeMillis()));
            fireCase.setUpdatedBy(actor != null && !actor.isBlank() ? actor : "system");
            caseRepo.save(fireCase);
            fireSurveyService.raiseStatus(intimationGenId, FireConstants.STATUS_FIRE_FINAL);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire case finalized successfully");
            response.setData(readinessService.evaluate(intimationGenId));
        } catch (Exception e) {
            log.error("Error finalizing Fire case {}: {}", intimationGenId, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to finalize Fire case: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel generateSection(FireReportRequestModel request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        if (request.getSection() == null || request.getSection().isBlank()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("section is required");
            return response;
        }
        String section = request.getSection().trim().toLowerCase(Locale.ENGLISH);
        String docName = sectionDocName(section);
        if (docName == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Unsupported Fire report section: " + section);
            return response;
        }
        try {
            if (intimationGateway.find(request.getIntimationGenId()).isEmpty()) {
                response.setHttpStatus(HttpStatus.NOT_FOUND);
                response.setMessage("Intimation not found: " + request.getIntimationGenId());
                return response;
            }
            FireCase fireCase = fireSurveyService.requireCase(request.getIntimationGenId());
            FireReadinessModel readiness = readinessService.evaluate(request.getIntimationGenId());
            FireReportData data = assemble(request, readiness, fireCase);
            String body = sectionHtml(data, section);
            if (body == null || body.isBlank()) {
                response.setHttpStatus(HttpStatus.PRECONDITION_FAILED);
                response.setMessage("No data available for section: " + section);
                return response;
            }
            byte[] pdf;
            try (FireReportPdfRenderer.PdfSession session = pdfRenderer.openSession()) {
                pdf = session.render(htmlBuilder.style() + body);
            }
            boolean draft = request.getMode() != null && "draft".equalsIgnoreCase(request.getMode());
            pdf = pdfRenderer.stampFooter(pdf, safe(fireCase.getReferenceNo()), safe(claimOf(data)),
                    letterheadService.companyName(data.getCompany()), insurerOf(data), draft);

            // Remove any previous version of this section from DMS and the report table.
            List<FinalDocumentSubmission> existing = finalDocumentSubmissionRepo
                    .findByCompanyGenIdAndInsurenceGenIdAndUploadType(
                            companyFor(request.getIntimationGenId()), request.getIntimationGenId(),
                            FireConstants.UPLOAD_TYPE_REPORT);
            for (FinalDocumentSubmission old : existing) {
                if (docName.equalsIgnoreCase(old.getDocName())) {
                    try {
                        fileSystem.deleteFileByReferenceNoAndUid(
                                old.getDocUuid(), old.getReferenceNo(), FireConstants.UPLOAD_TYPE_REPORT);
                    } catch (Exception fileError) {
                        log.warn("Unable to delete previous section file {}: {}", old.getDocUuid(), fileError.getMessage());
                    }
                    finalDocumentSubmissionRepo.delete(old);
                }
            }
            finalDocumentSubmissionRepo.flush();
            FireReportResponseModel result = store(pdf, docName, fireCase, request);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire report section generated successfully");
            response.setData(result);
        } catch (Exception e) {
            log.error("Error generating Fire report section {}: {}", section, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to generate Fire report section: " + e.getLocalizedMessage());
        }
        return response;
    }

    private String sectionDocName(String section) {
        switch (section) {
            case "about-claim":
                return "About_claim_report";
            case "about-policy":
                return "About_policy_report";
            case "about-loss":
                return "About_loss_report";
            case "field-survey":
                return "Field_survey_report";
            case "fsr":
                return "FSR_report";
            case "assessment":
                return "Assessment_report";
            case "conclusion":
                return "Conclusion_report";
            case "cover-page":
                return "Cover_page_report";
            case "check-list":
                return "Check_list_report";
            default:
                return null;
        }
    }

    private String sectionHtml(FireReportData data, String section) {
        switch (section) {
            case "about-claim":
                return htmlBuilder.aboutClaim(data);
            case "about-policy":
                return htmlBuilder.aboutPolicy(data);
            case "about-loss":
                return htmlBuilder.aboutLoss(data);
            case "field-survey":
                return htmlBuilder.fieldSurvey(data);
            case "fsr":
                return htmlBuilder.fsrReport(data);
            case "assessment":
                return htmlBuilder.assessment(data);
            case "conclusion":
                return htmlBuilder.conclusion(data);
            case "cover-page":
                return htmlBuilder.coverPage(data);
            case "check-list":
                return htmlBuilder.checklist(data);
            default:
                return "";
        }
    }

    @Override
    public ResponseModel latest(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            List<FinalDocumentSubmission> reports = finalDocumentSubmissionRepo
                    .findByCompanyGenIdAndInsurenceGenIdAndUploadType(
                            companyFor(intimationGenId), intimationGenId,
                            FireConstants.UPLOAD_TYPE_REPORT);
            FinalDocumentSubmission latest = reports.stream()
                    .filter(r -> r.getDocName() != null && r.getDocName().startsWith("Fire_Report_"))
                    .max(java.util.Comparator.comparing(FinalDocumentSubmission::getDocumentId))
                    .orElse(null);
            if (latest == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire report generated yet");
                return response;
            }
            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("documentId", latest.getDocumentId());
            meta.put("docUuid", latest.getDocUuid());
            meta.put("docName", latest.getDocName());
            meta.put("generatedAt", latest.getDocUploadTime());
            meta.put("uploadType", latest.getUploadType());
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Latest fire report metadata fetched successfully");
            response.setData(meta);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch latest report: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel downloadLatest(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            String companyGenId = companyFor(intimationGenId);
            List<FinalDocumentSubmission> reports = finalDocumentSubmissionRepo
                    .findByCompanyGenIdAndInsurenceGenIdAndUploadType(companyGenId, intimationGenId,
                            FireConstants.UPLOAD_TYPE_REPORT);
            FinalDocumentSubmission latest = reports.stream()
                    .filter(r -> r.getDocName() != null && r.getDocName().startsWith("Fire_Report_"))
                    .max(java.util.Comparator.comparing(FinalDocumentSubmission::getDocumentId))
                    .orElse(null);
            if (latest == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire report generated yet");
                return response;
            }
            ResponseEntity<ResponseModel> file = fileSystem.getFileByUuidAndReffDMS(
                    latest.getDocUuid(), latest.getReferenceNo(), FireConstants.UPLOAD_TYPE_REPORT);
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("docName", latest.getDocName());
            payload.put("docUuid", latest.getDocUuid());
            payload.put("generatedAt", latest.getDocUploadTime());
            if (file != null && file.getBody() != null && file.getBody().getData() instanceof Map<?, ?> map) {
                payload.put("base64Data", map.get("base64Data"));
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Latest fire report fetched successfully");
            response.setData(payload);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to download latest report: " + e.getLocalizedMessage());
        }
        return response;
    }

    // ───────────────────────── pipeline ─────────────────────────

    private byte[] render(FireReportData data, boolean draft) throws Exception {
        try (FireReportPdfRenderer.PdfSession session = pdfRenderer.openSession()) {
            List<TocEntry> entries = new ArrayList<>();
            byte[] front = session.render(htmlBuilder.style() + htmlBuilder.frontMatter(data));
            int page = effectivePageCount(front) + 1; // TOC page follows the front matter
            List<byte[]> bodyParts = new ArrayList<>();

            List<String[]> sections = new ArrayList<>();
            List<String> sectionHtml = new ArrayList<>();
            addSection(sections, sectionHtml, "1", "Executive Summary", htmlBuilder.executiveSummary(data));
            addSection(sections, sectionHtml, "2", "About the Claim", htmlBuilder.aboutClaim(data));
            addSection(sections, sectionHtml, "3", "Policy Verification", htmlBuilder.aboutPolicy(data));
            addSection(sections, sectionHtml, "4", "About the Loss", htmlBuilder.aboutLoss(data));
            addSection(sections, sectionHtml, "4A", "Photographs – Cause of Loss & Site", htmlBuilder.causeOfLossPhotos(data));
            addSection(sections, sectionHtml, "5", "Field Survey – SFSP", htmlBuilder.fieldSurvey(data));
            addSection(sections, sectionHtml, "5A", "Fire Survey Report (On Site)", htmlBuilder.fsrReport(data));
            addSection(sections, sectionHtml, "6", "Detailed Asset / P&M Supplement", htmlBuilder.assetSupplement(data));
            addSection(sections, sectionHtml, "7", "Assessment of Loss", htmlBuilder.assessment(data));
            addSection(sections, sectionHtml, "8", "Conclusion & Recommendation", htmlBuilder.conclusion(data));
            addSection(sections, sectionHtml, "9B", "Annexure B – Documents", htmlBuilder.annexureDocuments(data));
            addSection(sections, sectionHtml, "9E", "Annexure E – Certificate", htmlBuilder.certificate(data));

            for (int i = 0; i < sectionHtml.size(); i++) {
                byte[] part = session.render(htmlBuilder.style() + sectionHtml.get(i));
                entries.add(new TocEntry(sections.get(i)[0], sections.get(i)[1], page, sectionHtml.get(i)));
                bodyParts.add(part);
                page += effectivePageCount(part);
            }
            byte[] toc = session.render(htmlBuilder.style() + htmlBuilder.toc(entries));
            List<byte[]> all = new ArrayList<>();
            all.add(front);
            all.add(toc);
            all.addAll(bodyParts);
            byte[] merged = pdfRenderer.merge(all);
            return pdfRenderer.stampFooter(merged, safe(data.getFireCase() != null ? data.getFireCase().getReferenceNo() : ""),
                    safe(claimOf(data)), letterheadService.companyName(data.getCompany()),
                    insurerOf(data), draft);
        }
    }

    private int effectivePageCount(byte[] pdf) {
        int total = pdfRenderer.countPages(pdf);
        if (total <= 1) {
            return total;
        }
        try (PDDocument document = PDDocument.load(pdf)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setStartPage(total);
            stripper.setEndPage(total);
            if (stripper.getText(document).isBlank()) {
                return total - 1;
            }
        } catch (Exception ignored) {
        }
        return total;
    }
    private void addSection(List<String[]> sections, List<String> sectionHtml,
                            String number, String title, String html) {
        if (html == null || html.isBlank()) {
            return;
        }
        sections.add(new String[]{number, title});
        sectionHtml.add(html);
    }

    private FireReportData assemble(FireReportRequestModel request, FireReadinessModel readiness, FireCase fireCase) {
        FireReportData data = new FireReportData();
        data.setRequest(request);
        data.setReadiness(readiness);
        data.setFireCase(fireCase);
        Long id = request.getIntimationGenId();
        MiscIntimationSnapshot intimation = intimationGateway.find(id).orElse(null);
        data.setIntimation(intimation);
        data.setAboutClaim(fireAboutClaimRepo.findByIntimationGenId(id).orElse(null));
        data.setAboutPolicy(fireAboutPolicyRepo.findByIntimationGenId(id).orElse(null));
        data.setAboutLoss(fireAboutLossRepo.findByIntimationGenId(id).orElse(null));
        data.setLor(fireAboutLossLorRepo.findByIntimationGenId(id));
        data.setAssessment(assessmentRepo.findByIntimationGenId(id).orElse(null));
        data.setAssessmentSheets(assessmentSheetRepo.findByIntimationGenId(id));
        data.setConclusion(conclusionRepo.findByIntimationGenId(id).orElse(null));
        data.setSupplement(supplementRepo.findByIntimationGenId(id).orElse(null));

        List<FireCaseAnswer> answers = answerRepo.findByCaseId(fireCase.getId());
        data.setRawAnswers(answers);
        Map<String, Object> answerMap = new LinkedHashMap<>();
        for (FireCaseAnswer answer : answers) {
            if ("FIRE_ANNEXURE".equals(answer.getFieldId())) {
                data.setAnnexure(answer.getValueJson());
                continue;
            }
            if ("FIRE_CONCLUSION_UI".equals(answer.getFieldId())) {
                data.setConclusionUi(answer.getValueJson());
            }
            Object value = answer.getValueJson() != null ? answer.getValueJson() : answer.getValueText();
            answerMap.put(answer.getFieldId(), value);
        }
        data.setAnswers(answerMap);

        CompanyRegistered company = companyRegisteredRepo
                .findFirstByCompanyGenIdOrderByRegisteredIdAsc(fireCase.getCompanyGenId()).orElse(null);
        data.setCompany(company);
        data.setReportDate(request.getReportDate() != null && !request.getReportDate().isBlank()
                ? request.getReportDate()
                : new SimpleDateFormat("dd/MM/yyyy", Locale.ENGLISH).format(new Date()));
        data.setGeneratedAt(LocalDateTime.now().toString());
        data.setSurveyorName(request.getSurveyorName() != null && !request.getSurveyorName().isBlank()
                ? request.getSurveyorName()
                : (intimation != null ? intimation.getSurveyor() : ""));
        data.setSurveyorLicense(request.getSurveyorLicense() != null && !request.getSurveyorLicense().isBlank()
                ? request.getSurveyorLicense()
                : (company != null ? company.getLicenseNumber() : ""));
        data.setQrDataUri(letterheadService.qrDataUri(
                fireCase.getReferenceNo(), claimOf(data)));

        Registered registered = null;
        try {
            registered = registeredRepo.findByCompanyRegGenId(fireCase.getCompanyGenId());
        } catch (Exception e) {
            log.warn("Unable to load registered surveyor for signature: {}", e.getMessage());
        }
        String regAbbreviation = registered != null ? registered.getRegAbbreviation() : null;
        data.setSignatureDataUri(fetchDataUri(registered != null ? registered.getSignUUID() : null,
                regAbbreviation, "sign"));
        data.setLogoDataUri(fetchDataUri(company != null ? company.getLogoUuid() : null,
                regAbbreviation, "logo"));
        if (Boolean.TRUE.equals(request.getIncludePhotos())) {
            loadPhotos(data, fireCase, regAbbreviation);
            applyAnnexureCaptions(data);
        }
        return data;
    }

    private void applyAnnexureCaptions(FireReportData data) {
        try {
            JsonNode annexure = data.getAnnexure();
            if (annexure == null || !annexure.has("captions") || !annexure.get("captions").isArray()) {
                return;
            }
            JsonNode captions = annexure.get("captions");
            for (int i = 0; i < captions.size() && i < data.getPhotoCaptions().size(); i++) {
                JsonNode item = captions.get(i);
                if (item.hasNonNull("caption") && !item.get("caption").asText().isBlank()) {
                    data.getPhotoCaptions().set(i, item.get("caption").asText());
                }
            }
        } catch (Exception e) {
            log.debug("Unable to apply annexure captions: {}", e.getMessage());
        }
    }

    private void loadPhotos(FireReportData data, FireCase fireCase, String regAbbreviation) {
        try {
            List<FinalDocumentSubmission> files = new ArrayList<>(finalDocumentSubmissionRepo
                    .findByCompanyGenIdAndInsurenceGenIdAndUploadType(fireCase.getCompanyGenId(),
                            fireCase.getIntimationGenId(), FireConstants.UPLOAD_TYPE_IMAGES));
            if (files.isEmpty()) {
                files.addAll(finalDocumentSubmissionRepo
                        .findByCompanyGenIdAndInsurenceGenIdAndUploadType(fireCase.getCompanyGenId(),
                                fireCase.getIntimationGenId(), "photo"));
            }
            int index = 0;
            for (FinalDocumentSubmission file : files) {
                if (index >= 20) {
                    break;
                }
                String uri = fetchPhotoDataUri(file.getDocUuid(), regAbbreviation,
                        fireCase.getReferenceNo(),
                        file.getUploadType() != null ? file.getUploadType() : FireConstants.UPLOAD_TYPE_IMAGES);
                if (uri != null && !uri.isBlank()) {
                    data.getPhotoDataUris().add(uri);
                    data.getPhotoCaptions().add(file.getDocName() != null ? file.getDocName()
                            : "Photograph " + (index + 1));
                    index++;
                }
            }
        } catch (Exception e) {
            log.warn("Unable to load fire report photographs: {}", e.getMessage());
        }
    }

    private String fetchPhotoDataUri(String uuid, String regAbbreviation, String referenceNo, String uploadType) {
        String base64 = fetchBase64(uuid, regAbbreviation, referenceNo, uploadType);
        if (base64 == null || base64.isBlank()) {
            return null;
        }
        try {
            byte[] raw = Base64.getDecoder().decode(base64.contains(",") ? base64.split(",")[1] : base64);
            BufferedImage original = ImageIO.read(new ByteArrayInputStream(raw));
            if (original == null) {
                return "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(raw);
            }
            int max = 1600;
            int width = original.getWidth();
            int height = original.getHeight();
            double scale = Math.min(1.0, Math.min((double) max / width, (double) max / height));
            int targetWidth = Math.max(1, (int) Math.round(width * scale));
            int targetHeight = Math.max(1, (int) Math.round(height * scale));
            BufferedImage target = new BufferedImage(targetWidth, targetHeight, BufferedImage.TYPE_INT_RGB);
            Graphics2D graphics = target.createGraphics();
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                    RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            graphics.setColor(java.awt.Color.WHITE);
            graphics.fillRect(0, 0, targetWidth, targetHeight);
            graphics.drawImage(original, 0, 0, targetWidth, targetHeight, null);
            graphics.dispose();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(target, "jpg", out);
            return "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(out.toByteArray());
        } catch (Exception e) {
            log.debug("Unable to compress photo {}: {}", uuid, e.getMessage());
            return null;
        }
    }

    private String fetchDataUri(String uuid, String regAbbreviation, String uploadType) {
        String base64 = fetchBase64(uuid, regAbbreviation, null, uploadType);
        if (base64 == null || base64.isBlank()) {
            return null;
        }
        return "data:image/png;base64," + (base64.contains(",") ? base64.split(",")[1] : base64);
    }

    private String fetchBase64(String uuid, String regAbbreviation, String referenceNo, String uploadType) {
        if (uuid == null || uuid.isBlank()) {
            return null;
        }
        String dmsUploadType = "photo".equalsIgnoreCase(uploadType) ? "images" : uploadType;
        if (referenceNo != null && !referenceNo.isBlank()) {
            try {
                ResponseEntity<ResponseModel> refResponse = fileSystem
                        .getFileByUuidAndReffDMS(uuid, referenceNo, dmsUploadType);
                if (refResponse != null && refResponse.getBody() != null) {
                    Object data = refResponse.getBody().getData();
                    log.info("DMS {} {} data class={}", uploadType, uuid, data == null ? "null" : data.getClass().getName());
                    if (data instanceof java.util.Map<?, ?> map) {
                        Object base64 = map.get("base64Data");
                        log.info("DMS {} {} base64 len={}", uploadType, uuid, base64 == null ? 0 : String.valueOf(base64).length());
                        if (base64 != null && !String.valueOf(base64).isBlank()) {
                            return String.valueOf(base64);
                        }
                    } else if (data instanceof String text && !text.isBlank()) {
                        return text;
                    }
                }
            } catch (Exception e) {
                log.debug("Unable to fetch {} {} by reference: {}", uploadType, uuid, e.getMessage());
            }
        }
        if (regAbbreviation == null || regAbbreviation.isBlank()) {
            return null;
        }
        try {
            ResponseEntity<ApacheModel> response = fileSystem.getFileDMS(uuid, regAbbreviation, dmsUploadType);
            if (response != null && response.getBody() != null) {
                return response.getBody().getBase64Data();
            }
        } catch (Exception e) {
            log.debug("Unable to fetch {} {}: {}", uploadType, uuid, e.getMessage());
        }
        return null;
    }

    private FireReportResponseModel store(byte[] pdf, String docName, FireCase fireCase, FireReportRequestModel request) {
        FireReportResponseModel result = new FireReportResponseModel();
        ResponseEntity<ApacheModel> dms = fileSystem.saveDMS(pdf, fireCase.getReferenceNo(),
                FireConstants.UPLOAD_TYPE_REPORT);
        Timestamp now = new Timestamp(System.currentTimeMillis());
        FinalDocumentSubmission doc = new FinalDocumentSubmission();
        doc.setDocName(docName);
        doc.setDocType(FireConstants.DOC_TYPE_PDF);
        doc.setDocUploadTime(now);
        doc.setVehicleNumber(fireCase.getOccupancy());
        doc.setCompanyGenId(fireCase.getCompanyGenId());
        doc.setInsurenceGenId(fireCase.getIntimationGenId());
        doc.setReferenceNo(fireCase.getReferenceNo());
        doc.setUploadType(FireConstants.UPLOAD_TYPE_REPORT);
        doc.setPage(1);
        doc.setIsDeleted(false);
        if (dms != null && dms.getBody() != null) {
            doc.setDocUuid(dms.getBody().getUuid());
            result.setDocUuid(dms.getBody().getUuid());
        }
        if (doc.getDocUuid() == null || doc.getDocUuid().isBlank()) {
            throw new RuntimeException("Report was rendered but could not be stored in DMS");
        }
        FinalDocumentSubmission saved = finalDocumentSubmissionRepo.saveAndFlush(doc);
        result.setDocumentId(saved.getDocumentId());
        result.setDocName(docName);
        result.setPageCount(pdfRenderer.countPages(pdf));
        result.setGeneratedAt(now.toInstant().toString());
        result.setMode(request != null && request.getMode() != null ? request.getMode() : "final");
        return result;
    }

    private int nextVersion(Long intimationGenId) {
        String company = companyFor(intimationGenId);
        List<FinalDocumentSubmission> reports = finalDocumentSubmissionRepo
                .findByCompanyGenIdAndInsurenceGenIdAndUploadType(company, intimationGenId,
                        FireConstants.UPLOAD_TYPE_REPORT);
        long count = reports.stream()
                .filter(r -> r.getDocName() != null && r.getDocName().startsWith("Fire_Report_"))
                .count();
        return (int) count + 1;
    }

    private String companyFor(Long intimationGenId) {
        FireCase fireCase = caseRepo.findByIntimationGenId(intimationGenId).orElse(null);
        return fireCase != null ? fireCase.getCompanyGenId()
                : intimationGateway.companyGenId(intimationGenId);
    }

    private String claimOf(FireReportData data) {
        if (data.getAboutClaim() != null && data.getAboutClaim().getClaimNo() != null) {
            return data.getAboutClaim().getClaimNo();
        }
        return data.getIntimation() != null ? data.getIntimation().getClaimNo() : "";
    }

    private String insurerOf(FireReportData data) {
        if (data.getAboutClaim() != null && data.getAboutClaim().getDeputingOffice() != null) {
            return data.getAboutClaim().getDeputingOffice();
        }
        return data.getIntimation() != null ? data.getIntimation().getInsurerName() : "";
    }

    private String sanitize(String value) {
        if (value == null) return "fire";
        return value.replaceAll("[^A-Za-z0-9]+", "_");
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}



