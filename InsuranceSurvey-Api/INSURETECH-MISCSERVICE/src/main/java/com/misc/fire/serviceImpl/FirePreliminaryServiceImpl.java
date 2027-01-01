package com.misc.fire.serviceImpl;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.FireAboutClaim;
import com.misc.fire.entity.FireAboutLoss;
import com.misc.fire.entity.FireAboutLossLor;
import com.misc.fire.entity.FireAboutPolicy;
import com.misc.fire.entity.FireCase;
import com.misc.fire.model.FireClaimRequest;
import com.misc.fire.model.FireLossRequest;
import com.misc.fire.model.FirePolicyRequest;
import com.misc.fire.model.FireRequestMetadata;
import com.misc.fire.repo.FireAboutClaimRepo;
import com.misc.fire.repo.FireAboutLossLorRepo;
import com.misc.fire.repo.FireAboutLossRepo;
import com.misc.fire.repo.FireAboutPolicyRepo;
import com.misc.fire.service.FirePreliminaryService;
import com.misc.fire.service.FireSurveyService;
import com.misc.model.AboutClaimModel;
import com.misc.model.AboutLossModel;
import com.misc.model.PolicyApiRequestModel;
import com.misc.model.ResponseModel;

@Service
public class FirePreliminaryServiceImpl implements FirePreliminaryService {

    private static final Logger log = LoggerFactory.getLogger(FirePreliminaryServiceImpl.class);

    @Autowired
    private FireAboutClaimRepo fireAboutClaimRepo;
    @Autowired
    private FireAboutPolicyRepo fireAboutPolicyRepo;
    @Autowired
    private FireAboutLossRepo fireAboutLossRepo;
    @Autowired
    private FireAboutLossLorRepo fireAboutLossLorRepo;
    @Autowired
    private FireSurveyService fireSurveyService;

    // ─────────────────────────── About Claim ───────────────────────────

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveAboutClaim(FireClaimRequest request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getMetaData() == null
                || request.getMetaData().getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            Long intimationGenId = request.getMetaData().getIntimationGenId();
            FireAboutClaim entity = fireAboutClaimRepo.findByIntimationGenId(intimationGenId)
                    .orElseGet(FireAboutClaim::new);
            boolean isNew = entity.getFireAboutClaimGenId() == null;
            entity.setIntimationGenId(intimationGenId);
            entity.setCompanyGenId(request.getMetaData().getCompanyGenId());

            if (request.getReportHeader() != null) {
                entity.setReportTitle(request.getReportHeader().getReportTitle());
            }
            if (request.getPolicyInformation() != null) {
                entity.setPolicyNo(request.getPolicyInformation().getPolicyNo());
                entity.setClaimNo(request.getPolicyInformation().getClaimNo());
                entity.setPeriodOfInsurance(request.getPolicyInformation().getPeriod());
                entity.setSumInsured(parseAmount(request.getPolicyInformation().getSumInsured()));
                entity.setRelevantSumInsured(parseAmount(request.getPolicyInformation().getRelevantSumInsured()));
                entity.setEndorsement(request.getPolicyInformation().getEndorsement());
            }
            if (request.getInsuranceDetails() != null) {
                entity.setDeputingOffice(request.getInsuranceDetails().getDeputingOffice());
                entity.setDeputingOfficeAddress(request.getInsuranceDetails().getDeputingOfficeAddress());
                entity.setUnderwritingOffice(request.getInsuranceDetails().getUnderwritingOffice());
                entity.setPolicyHolder(request.getInsuranceDetails().getPolicyHolder());
                entity.setPolicyHolderAddress(request.getInsuranceDetails().getPolicyHolderAddress());
                entity.setPolicyType(request.getInsuranceDetails().getPolicyType());
                entity.setFinanceDetails(request.getInsuranceDetails().getFinance());
                entity.setSubjectMatter(request.getInsuranceDetails().getSubjectMatter());
                entity.setClaimant(request.getInsuranceDetails().getClaimant());
            }
            if (request.getAdditionalInformation() != null) {
                entity.setAdditionalBox1(sanitize(request.getAdditionalInformation().getAdditionalBox1()));
            }
            if (request.getLossAndSurveyDetails() != null) {
                entity.setLossRevealedDate(request.getLossAndSurveyDetails().getLossRevealedDate());
                entity.setActualTimeOfLoss(request.getLossAndSurveyDetails().getActualTimeLoss());
                entity.setPlaceOfLoss(request.getLossAndSurveyDetails().getPlaceLoss());
                entity.setPersonPresentAtLoss(request.getLossAndSurveyDetails().getPersonLoss());
                entity.setIntimationReceived(request.getLossAndSurveyDetails().getIntimationReceived());
                entity.setSurveyConducted(request.getLossAndSurveyDetails().getSurveyConducted());
                entity.setRepresentativeAtSurvey(request.getLossAndSurveyDetails().getRepresentativeSurvey());
                entity.setLocationOfLoss(request.getLossAndSurveyDetails().getLocationLoss());
                entity.setNatureOfLoss(request.getLossAndSurveyDetails().getNatureLoss());
                entity.setDeputation(request.getLossAndSurveyDetails().getDeputation());
                entity.setLocationOfSurvey(request.getLossAndSurveyDetails().getLocationSurvey());
            }
            if (request.getNotes() != null) {
                entity.setNotesBox1(sanitize(request.getNotes().getNotesBox1()));
            }
            Timestamp now = now();
            if (isNew) {
                entity.setCreatedAt(now);
                entity.setCreatedBy(request.getMetaData().getCompanyGenId());
            } else {
                entity.setUpdatedAt(now);
                entity.setUpdatedBy(request.getMetaData().getCompanyGenId());
            }
            fireAboutClaimRepo.save(entity);
            fireSurveyService.requireCase(intimationGenId);
            fireSurveyService.raiseStatus(intimationGenId, FireConstants.STATUS_FIRE_PRELIMINARY_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire claim details saved successfully");
            response.setData(buildClaimResponse(entity, request.getMetaData()));
        } catch (Exception e) {
            log.error("Error saving fire about claim: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAboutClaim(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireAboutClaim entity = fireAboutClaimRepo.findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire claim data found");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire claim details fetched successfully");
            response.setData(buildClaimResponse(entity, null));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    // ─────────────────────────── About Policy ───────────────────────────

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveAboutPolicy(FirePolicyRequest request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getMetadata() == null
                || request.getMetadata().getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            Long intimationGenId = request.getMetadata().getIntimationGenId();
            FireAboutPolicy entity = fireAboutPolicyRepo.findByIntimationGenId(intimationGenId)
                    .orElseGet(FireAboutPolicy::new);
            boolean isNew = entity.getFireAboutPolicyGenId() == null;
            PolicyApiRequestModel.PolicyData data = request.getData();
            if (data != null) {
                if (data.getHeaderSection() != null) {
                    entity.setPolicyNumber(data.getHeaderSection().getPolicyNumber());
                    entity.setActiveStatus(data.getHeaderSection().getActiveStatus());
                    entity.setCloseProximity(data.getHeaderSection().getCloseProximity());
                    entity.setVb64(data.getHeaderSection().getVb64());
                }
                if (data.getInsurancePolicyParticulars() != null) {
                    entity.setInsurerName(data.getInsurancePolicyParticulars().getInsurerName());
                    entity.setInsurerAddress(data.getInsurancePolicyParticulars().getInsurerAddress());
                    entity.setInsuredName(data.getInsurancePolicyParticulars().getInsuredNamePolicy());
                    entity.setInsuredAddress(data.getInsurancePolicyParticulars().getInsuredAddressPolicy());
                    entity.setTypeOfPolicy(data.getInsurancePolicyParticulars().getTypeOfPolicy());
                    entity.setLocationInPolicy(data.getInsurancePolicyParticulars().getLocationInPolicy());
                    entity.setOtherPolicy(data.getInsurancePolicyParticulars().getAnyOtherPolicy());
                }
                if (data.getSubjectMatterDetails() != null) {
                    entity.setAssetInProposal(data.getSubjectMatterDetails().getAssetInProposal());
                    entity.setIdentification(data.getSubjectMatterDetails().getIdentification());
                    entity.setAdditionalDescription(data.getSubjectMatterDetails().getAdditionalDescription());
                    entity.setTotalSumInsured(data.getSubjectMatterDetails().getTotalSumInsured());
                    entity.setRelevantSumInsured(data.getSubjectMatterDetails().getRelevantSiAsset());
                    entity.setUnderInsurance(data.getSubjectMatterDetails().getUnderInsurance());
                }
                if (data.getCoverageAndClauses() != null) {
                    entity.setPolicyCoverage(data.getCoverageAndClauses().getPolicyCoverage());
                    entity.setExpressClause(data.getCoverageAndClauses().getExpressClause());
                    entity.setExcessClause(data.getCoverageAndClauses().getExcessClause());
                }
                if (data.getLocationOfProperty() != null) {
                    entity.setLatitude(data.getLocationOfProperty().getLatitude());
                    entity.setLongitude(data.getLocationOfProperty().getLongitude());
                    entity.setPropertyAddress(data.getLocationOfProperty().getPropertyAddress());
                    entity.setNorthDescription(data.getLocationOfProperty().getNorthDescription());
                    entity.setSouthDescription(data.getLocationOfProperty().getSouthDescription());
                    entity.setEastDescription(data.getLocationOfProperty().getEastDescription());
                    entity.setWestDescription(data.getLocationOfProperty().getWestDescription());
                }
                Map<String, String> ip = data.getInsurancePolicyParticularsCheckboxes();
                entity.setCheckInsurerName(checked(ip, "A_insurerName"));
                entity.setCheckInsurerAddress(checked(ip, "B_insurerAddress"));
                entity.setCheckInsuredName(checked(ip, "C_insuredName"));
                entity.setCheckInsuredAddress(checked(ip, "D_insuredAddress"));
                entity.setCheckTypeOfPolicy(checked(ip, "E_typeOfPolicy"));
                entity.setCheckLocationInPolicy(checked(ip, "F_locationInPolicy"));
                entity.setCheckOtherPolicy(checked(ip, "H_anyOtherPolicy"));

                Map<String, String> sm = data.getSubjectMatterCheckboxes();
                entity.setCheckAssetInProposal(checked(sm, "2_1A_assetInProposal"));
                entity.setCheckIdentification(checked(sm, "2_1B_identification"));
                entity.setCheckAdditionalDescription(checked(sm, "2_1C_additionalDescription"));
                entity.setCheckTotalSumInsured(checked(sm, "2_1D_totalSumInsured"));
                entity.setCheckRelevantSumInsured(checked(sm, "2_1E_relevantSiAsset"));
                entity.setCheckUnderInsurance(checked(sm, "2_1F_underInsurance"));

                Map<String, String> cc = data.getCoverageCheckboxes();
                entity.setCheckPolicyCoverage(checked(cc, "2_2A_policyCoverage"));
                entity.setCheckExpressClause(checked(cc, "2_2B_expressClause"));
                entity.setCheckExcessClause(checked(cc, "2_2C_excessClause"));
            }
            entity.setIntimationGenId(intimationGenId);
            entity.setCompanyGenId(request.getMetadata().getCompanyGenId());
            Timestamp now = now();
            if (isNew) {
                entity.setCreatedAt(now);
                entity.setCreatedBy(request.getMetadata().getCompanyGenId());
            } else {
                entity.setUpdatedAt(now);
                entity.setUpdatedBy(request.getMetadata().getCompanyGenId());
            }
            fireAboutPolicyRepo.save(entity);
            fireSurveyService.requireCase(intimationGenId);
            fireSurveyService.raiseStatus(intimationGenId, FireConstants.STATUS_FIRE_PRELIMINARY_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire policy details saved successfully");
            response.setData(buildPolicyResponse(entity, request.getMetadata()));
        } catch (Exception e) {
            log.error("Error saving fire about policy: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAboutPolicy(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireAboutPolicy entity = fireAboutPolicyRepo.findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire policy data found");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire policy data fetched successfully");
            response.setData(buildPolicyResponse(entity, null));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getPolicyTemplate() {
        ResponseModel response = new ResponseModel();
        Map<String, Object> template = new LinkedHashMap<>();
        template.put("policyForms", List.of("SFSP", "Bharat Laghu Udyam Suraksha",
                "Bharat Sookshma Udyam Suraksha", "Other"));
        template.put("coverages", List.of("Fire", "Lightning", "Explosion / Implosion",
                "Aircraft Damage", "RSMD", "STFI", "Impact Damage", "Subsidence & Landslide",
                "Water Tank Bursting", "Missile Testing", "Sprinkler Leakage", "Bush Fire",
                "Earthquake", "Theft within 7 days", "Terrorism", "Add-ons"));
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Fire policy template fetched successfully");
        response.setData(template);
        return response;
    }

    // ─────────────────────────── About Loss ───────────────────────────

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveAboutLoss(FireLossRequest request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getMetaData() == null
                || request.getMetaData().getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            Long intimationGenId = request.getMetaData().getIntimationGenId();
            FireAboutLoss entity = fireAboutLossRepo.findByIntimationGenId(intimationGenId)
                    .orElseGet(FireAboutLoss::new);
            boolean isNew = entity.getFireAboutLossGenId() == null;
            entity.setIntimationGenId(intimationGenId);
            entity.setCompanyGenId(request.getMetaData().getCompanyGenId());
            if (request.getData() != null) {
                entity.setInitialInformationHtml(sanitize(request.getData().getInitialInformationHTML()));
                entity.setAssetDescriptionHtml(sanitize(request.getData().getAssetDescriptionHTML()));
            }
            Timestamp now = now();
            if (isNew) {
                entity.setCreatedAt(now);
                entity.setCreatedBy(request.getMetaData().getCompanyGenId());
            } else {
                entity.setUpdatedAt(now);
                entity.setUpdatedBy(request.getMetaData().getCompanyGenId());
            }
            fireAboutLossRepo.save(entity);

            fireAboutLossLorRepo.deleteByIntimationGenId(intimationGenId);
            if (request.getData() != null && request.getData().getLorRequirements() != null) {
                for (AboutLossModel.LorRequirementModel lorModel : request.getData().getLorRequirements()) {
                    FireAboutLossLor lor = new FireAboutLossLor();
                    lor.setIntimationGenId(intimationGenId);
                    lor.setSerialNumberLeft(lorModel.getSerialNumberLeft());
                    lor.setRequirementLeftHtml(sanitize(lorModel.getRequirementLeftHTML()));
                    lor.setSerialNumberRight(lorModel.getSerialNumberRight());
                    lor.setRequirementRightHtml(sanitize(lorModel.getRequirementRightHTML()));
                    fireAboutLossLorRepo.save(lor);
                }
            }
            fireSurveyService.requireCase(intimationGenId);
            fireSurveyService.raiseStatus(intimationGenId, FireConstants.STATUS_FIRE_PRELIMINARY_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire loss details saved successfully");
            response.setData(buildLossResponse(entity, request.getMetaData()));
        } catch (Exception e) {
            log.error("Error saving fire about loss: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAboutLoss(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireAboutLoss entity = fireAboutLossRepo.findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire loss data found");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire loss details fetched successfully");
            response.setData(buildLossResponse(entity, null));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAboutLossTemplate() {
        ResponseModel response = new ResponseModel();
        Map<String, Object> template = new LinkedHashMap<>();
        template.put("initialInformationHTML",
                "<p>The insured M/s {{insuredName}} holds Policy No. {{policyNo}} covering the subject matter at "
                        + "{{placeOfLoss}} for a sum insured of Rs. {{sumInsured}}. The policy was in force on the date "
                        + "of loss. The operative peril is {{peril}} under the {{policyForm}}.</p>"
                        + "<p>On {{dateOfLoss}}, a fire loss occurred at the insured premises. The insured intimated the "
                        + "loss on {{dateOfIntimation}} and the undersigned surveyed the premises on {{surveyDate}}.</p>");
        template.put("assetDescriptionHTML",
                "<p>The affected property comprises building, plant &amp; machinery, stock and contents as per the "
                        + "policy schedule. The damage was verified against purchase invoices, fixed asset register and "
                        + "stock records.</p>");
        List<Map<String, Object>> lor = new ArrayList<>();
        String[][] defaultLor = new String[][]{
                {"Policy copy with schedule and endorsements", "Claim form"},
                {"FIR / police complaint (if applicable)", "Fire brigade report / attendance certificate"},
                {"Panchnama / spot survey report", "Photographs and video evidence"},
                {"Purchase invoices / fixed asset register", "Stock statements / stock register / GST returns"},
                {"Repair estimates / OEM report", "Salvage segregation statement"},
                {"Previous loss history", "Any other relevant document"}
        };
        int id = 1;
        for (String[] row : defaultLor) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", id);
            item.put("serialNumberLeft", id * 2 - 1);
            item.put("requirementLeftHTML", row[0]);
            item.put("serialNumberRight", id * 2);
            item.put("requirementRightHTML", row[1]);
            lor.add(item);
            id++;
        }
        template.put("lorRequirements", lor);
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Fire loss template fetched successfully");
        response.setData(template);
        return response;
    }

    // ─────────────────────────── response builders ───────────────────────────

    private FireClaimRequest buildClaimResponse(FireAboutClaim entity, FireRequestMetadata metadata) {
        FireClaimRequest model = new FireClaimRequest();
        AboutClaimModel.ReportHeader header = new AboutClaimModel.ReportHeader();
        header.setReportTitle(entity.getReportTitle());
        model.setReportHeader(header);

        AboutClaimModel.PolicyInformation policy = new AboutClaimModel.PolicyInformation();
        policy.setPolicyNo(entity.getPolicyNo());
        policy.setClaimNo(entity.getClaimNo());
        policy.setPeriod(entity.getPeriodOfInsurance());
        policy.setSumInsured(asText(entity.getSumInsured()));
        policy.setRelevantSumInsured(asText(entity.getRelevantSumInsured()));
        policy.setEndorsement(entity.getEndorsement());
        model.setPolicyInformation(policy);

        AboutClaimModel.InsuranceDetails insurance = new AboutClaimModel.InsuranceDetails();
        insurance.setDeputingOffice(entity.getDeputingOffice());
        insurance.setDeputingOfficeAddress(entity.getDeputingOfficeAddress());
        insurance.setUnderwritingOffice(entity.getUnderwritingOffice());
        insurance.setPolicyHolder(entity.getPolicyHolder());
        insurance.setPolicyHolderAddress(entity.getPolicyHolderAddress());
        insurance.setPolicyType(entity.getPolicyType());
        insurance.setFinance(entity.getFinanceDetails());
        insurance.setSubjectMatter(entity.getSubjectMatter());
        insurance.setClaimant(entity.getClaimant());
        model.setInsuranceDetails(insurance);

        AboutClaimModel.AdditionalInformation additional = new AboutClaimModel.AdditionalInformation();
        additional.setAdditionalBox1(entity.getAdditionalBox1());
        model.setAdditionalInformation(additional);

        AboutClaimModel.LossAndSurveyDetails loss = new AboutClaimModel.LossAndSurveyDetails();
        loss.setLossRevealedDate(entity.getLossRevealedDate());
        loss.setActualTimeLoss(entity.getActualTimeOfLoss());
        loss.setPlaceLoss(entity.getPlaceOfLoss());
        loss.setPersonLoss(entity.getPersonPresentAtLoss());
        loss.setIntimationReceived(entity.getIntimationReceived());
        loss.setSurveyConducted(entity.getSurveyConducted());
        loss.setRepresentativeSurvey(entity.getRepresentativeAtSurvey());
        loss.setLocationLoss(entity.getLocationOfLoss());
        loss.setNatureLoss(entity.getNatureOfLoss());
        loss.setDeputation(entity.getDeputation());
        loss.setLocationSurvey(entity.getLocationOfSurvey());
        model.setLossAndSurveyDetails(loss);

        AboutClaimModel.Notes notes = new AboutClaimModel.Notes();
        notes.setNotesBox1(entity.getNotesBox1());
        model.setNotes(notes);

        model.setMetaData(metadata != null ? metadata : metadata(entity.getIntimationGenId(), entity.getCompanyGenId()));
        return model;
    }

    private FirePolicyRequest buildPolicyResponse(FireAboutPolicy entity, FireRequestMetadata metadata) {
        FirePolicyRequest model = new FirePolicyRequest();
        PolicyApiRequestModel.PolicyData data = new PolicyApiRequestModel.PolicyData();

        PolicyApiRequestModel.HeaderSection header = new PolicyApiRequestModel.HeaderSection();
        header.setPolicyNumber(entity.getPolicyNumber());
        header.setActiveStatus(entity.getActiveStatus());
        header.setCloseProximity(entity.getCloseProximity());
        header.setVb64(entity.getVb64());
        data.setHeaderSection(header);

        PolicyApiRequestModel.InsuranceParticulars insurance = new PolicyApiRequestModel.InsuranceParticulars();
        insurance.setInsurerName(entity.getInsurerName());
        insurance.setInsurerAddress(entity.getInsurerAddress());
        insurance.setInsuredNamePolicy(entity.getInsuredName());
        insurance.setInsuredAddressPolicy(entity.getInsuredAddress());
        insurance.setTypeOfPolicy(entity.getTypeOfPolicy());
        insurance.setLocationInPolicy(entity.getLocationInPolicy());
        insurance.setAnyOtherPolicy(entity.getOtherPolicy());
        data.setInsurancePolicyParticulars(insurance);

        PolicyApiRequestModel.SubjectMatter subject = new PolicyApiRequestModel.SubjectMatter();
        subject.setAssetInProposal(entity.getAssetInProposal());
        subject.setIdentification(entity.getIdentification());
        subject.setAdditionalDescription(entity.getAdditionalDescription());
        subject.setTotalSumInsured(entity.getTotalSumInsured());
        subject.setRelevantSiAsset(entity.getRelevantSumInsured());
        subject.setUnderInsurance(entity.getUnderInsurance());
        data.setSubjectMatterDetails(subject);

        PolicyApiRequestModel.CoverageClauses coverage = new PolicyApiRequestModel.CoverageClauses();
        coverage.setPolicyCoverage(entity.getPolicyCoverage());
        coverage.setExpressClause(entity.getExpressClause());
        coverage.setExcessClause(entity.getExcessClause());
        data.setCoverageAndClauses(coverage);

        PolicyApiRequestModel.LocationProperty location = new PolicyApiRequestModel.LocationProperty();
        location.setLatitude(entity.getLatitude());
        location.setLongitude(entity.getLongitude());
        location.setPropertyAddress(entity.getPropertyAddress());
        location.setNorthDescription(entity.getNorthDescription());
        location.setSouthDescription(entity.getSouthDescription());
        location.setEastDescription(entity.getEastDescription());
        location.setWestDescription(entity.getWestDescription());
        data.setLocationOfProperty(location);

        Map<String, String> ip = new LinkedHashMap<>();
        ip.put("A_insurerName", tick(entity.getCheckInsurerName()));
        ip.put("B_insurerAddress", tick(entity.getCheckInsurerAddress()));
        ip.put("C_insuredName", tick(entity.getCheckInsuredName()));
        ip.put("D_insuredAddress", tick(entity.getCheckInsuredAddress()));
        ip.put("E_typeOfPolicy", tick(entity.getCheckTypeOfPolicy()));
        ip.put("F_locationInPolicy", tick(entity.getCheckLocationInPolicy()));
        ip.put("H_anyOtherPolicy", tick(entity.getCheckOtherPolicy()));
        data.setInsurancePolicyParticularsCheckboxes(ip);

        Map<String, String> sm = new LinkedHashMap<>();
        sm.put("2_1A_assetInProposal", tick(entity.getCheckAssetInProposal()));
        sm.put("2_1B_identification", tick(entity.getCheckIdentification()));
        sm.put("2_1C_additionalDescription", tick(entity.getCheckAdditionalDescription()));
        sm.put("2_1D_totalSumInsured", tick(entity.getCheckTotalSumInsured()));
        sm.put("2_1E_relevantSiAsset", tick(entity.getCheckRelevantSumInsured()));
        sm.put("2_1F_underInsurance", tick(entity.getCheckUnderInsurance()));
        data.setSubjectMatterCheckboxes(sm);

        Map<String, String> cc = new LinkedHashMap<>();
        cc.put("2_2A_policyCoverage", tick(entity.getCheckPolicyCoverage()));
        cc.put("2_2B_expressClause", tick(entity.getCheckExpressClause()));
        cc.put("2_2C_excessClause", tick(entity.getCheckExcessClause()));
        data.setCoverageCheckboxes(cc);

        model.setData(data);
        model.setMetadata(metadata != null ? metadata : metadata(entity.getIntimationGenId(), entity.getCompanyGenId()));
        return model;
    }

    private FireLossRequest buildLossResponse(FireAboutLoss entity, FireRequestMetadata metadata) {
        FireLossRequest model = new FireLossRequest();
        AboutLossModel.LossData data = new AboutLossModel.LossData();
        data.setInitialInformationHTML(entity.getInitialInformationHtml());
        data.setAssetDescriptionHTML(entity.getAssetDescriptionHtml());
        List<AboutLossModel.LorRequirementModel> lorList = new ArrayList<>();
        int sequenceId = 1;
        for (FireAboutLossLor lor : fireAboutLossLorRepo.findByIntimationGenId(entity.getIntimationGenId())) {
            AboutLossModel.LorRequirementModel item = new AboutLossModel.LorRequirementModel();
            item.setId(sequenceId++);
            item.setSerialNumberLeft(lor.getSerialNumberLeft());
            item.setRequirementLeftHTML(lor.getRequirementLeftHtml());
            item.setSerialNumberRight(lor.getSerialNumberRight());
            item.setRequirementRightHTML(lor.getRequirementRightHtml());
            lorList.add(item);
        }
        data.setLorRequirements(lorList);
        model.setData(data);
        model.setMetaData(metadata != null ? metadata : metadata(entity.getIntimationGenId(), entity.getCompanyGenId()));
        return model;
    }

    private FireRequestMetadata metadata(Long intimationGenId, String companyGenId) {
        FireRequestMetadata metadata = new FireRequestMetadata();
        metadata.setIntimationGenId(intimationGenId);
        metadata.setCompanyGenId(companyGenId);
        return metadata;
    }

    private boolean checked(Map<String, String> map, String key) {
        return map != null && "tick".equalsIgnoreCase(map.get(key));
    }

    private String tick(Boolean value) {
        return Boolean.TRUE.equals(value) ? "tick" : "";
    }

    private String sanitize(String html) {
        if (html == null || html.isBlank()) {
            return html;
        }
        return Jsoup.clean(html, Safelist.relaxed().addTags("p", "div", "span", "br")
                .addAttributes(":all", "style", "class"));
    }

    private BigDecimal parseAmount(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return new BigDecimal(value.replaceAll("[^0-9.\\-]", ""));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String asText(BigDecimal value) {
        return value == null ? null : value.stripTrailingZeros().toPlainString();
    }

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }
}
