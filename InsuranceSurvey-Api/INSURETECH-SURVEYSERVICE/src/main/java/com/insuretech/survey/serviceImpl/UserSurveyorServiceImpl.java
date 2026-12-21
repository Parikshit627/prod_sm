package com.insuretech.survey.serviceImpl;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.DamageDetails;
import com.insuretech.survey.entity.Efficiency;
import com.insuretech.survey.entity.FeatureMaster;
import com.insuretech.survey.entity.InsurerCompanyMapping;
import com.insuretech.survey.entity.LinkGeneratedHistory;
import com.insuretech.survey.entity.PhotoPendingAi;
import com.insuretech.survey.entity.PolicyDetails;
import com.insuretech.survey.entity.ReferenceNoCounter;
import com.insuretech.survey.entity.Status;
import com.insuretech.survey.entity.SurveyLinks;
import com.insuretech.survey.entity.UserFeatureOverride;
import com.insuretech.survey.entity.UserSurveyorBasicDetails;
import com.insuretech.survey.entity.VehicleDetails;
import com.insuretech.survey.helper.QueryConstants;
import com.insuretech.survey.model.AllModuleRequestResponseModel;
import com.insuretech.survey.model.AssignApprovalModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveUserSurveyorBasicDetailsModel;
import com.insuretech.survey.model.SurveyLinkModel;
import com.insuretech.survey.model.cancelRequestModel;
import com.insuretech.survey.service.UserSurveyorService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import jakarta.persistence.TypedQuery;

@Service
public class UserSurveyorServiceImpl extends AbstractMasterRepository implements UserSurveyorService {

	Logger log = LoggerFactory.getLogger(UserSurveyorServiceImpl.class);

	@Override
	public ResponseModel saveBasicDetails(SaveUserSurveyorBasicDetailsModel saveUserSurveyorBasicDetailsModel) {
		String methodName = "saveBasicDetails";
		ResponseModel response = new ResponseModel();

		try {

			List<Efficiency> efficiencyList = efficiencyRepo
					.findByUserNameOrderByEfficiencyIdDesc(saveUserSurveyorBasicDetailsModel.getCompanyGenId());

			Efficiency efficiency = null;
			if (efficiencyList != null && !efficiencyList.isEmpty()) {
				efficiency = efficiencyList.get(0);
				if (efficiency.getAssignedCredit() <= efficiency.getUsedCredit()) {
					log.info("NO credit left for CompanyGenId : " + saveUserSurveyorBasicDetailsModel.getCompanyGenId(),
							"  Method Name" + methodName + " Class : " + this.getClass());
					response.setHttpStatus(HttpStatus.CONFLICT);
					response.setMessage(
							"NO credit left for CompanyGenId : " + saveUserSurveyorBasicDetailsModel.getCompanyGenId());
					return response;
				}
			} else {
				log.error(
						"NO credit details found by CompanyGenId : "
								+ saveUserSurveyorBasicDetailsModel.getCompanyGenId(),
						"  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.CONFLICT);
				response.setMessage("NO credit details found for CompanyGenId : "
						+ saveUserSurveyorBasicDetailsModel.getCompanyGenId());
				return response;
			}

			log.info("Saving user Surveyor basic (initial) details by userSurveyorLoginId: "
					+ saveUserSurveyorBasicDetailsModel.getCreatedBy() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			UserSurveyorBasicDetails userSurveyorBasicDetails = new UserSurveyorBasicDetails();
			BeanUtils.copyProperties(saveUserSurveyorBasicDetailsModel, userSurveyorBasicDetails);
			String cleanAsset = userSurveyorBasicDetails.getAsset() != null ? userSurveyorBasicDetails.getAsset().trim()
					: null;

			userSurveyorBasicDetails.setAsset(cleanAsset);
			userSurveyorBasicDetails.setReferenceNo(generateRefrenceNo(saveUserSurveyorBasicDetailsModel));
			userSurveyorBasicDetails.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			userSurveyorBasicDetails.setCurrentStatus(CommonConstants.BASIC_INITIAL_DETAILS);
			// Change -- Aman -- Start
			userSurveyorBasicDetails.setAssignTo(saveUserSurveyorBasicDetailsModel.getAssistantEmail());
			userSurveyorBasicDetails.setDocSubmitted(false);
			// Change -- Aman -- End
			userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);

			if (efficiency != null) {
				if(efficiency.getPlan()!=null) {
					Set<String> features = planFeatureMappingRepo
					        .getPlanFeatures(efficiency.getPlan().getPricingGenId())
					        .stream()
					        .map(FeatureMaster::getFeatureCode)
					        .collect(Collectors.toSet());

							List<UserFeatureOverride> overrides =
									userFeatureOverrideRepo.findByCompanyGenId(saveUserSurveyorBasicDetailsModel.getCompanyGenId());
						
							for (UserFeatureOverride override : overrides) {
						
							    String code = override.getFeature().getFeatureCode();
						
							    if (!override.getAccessGrant()) {
							    	features.remove(code);      // Revoke
							    }
							    else {
							    	features.add(code);
							    }
							}
							
							efficiency.setFeatures(features);
			
			}
				Integer token =userPricingMasterRepo.findTokenByFeatureCodeAndCompanyGenId(CommonConstants.MOTOR_FEATURE, saveUserSurveyorBasicDetailsModel.getCompanyGenId());
				if(token!=null && efficiency.getFeatures()!=null && efficiency.getFeatures().contains(CommonConstants.SURVEY_WIZARD_FEATURE)) {
					token+=userPricingMasterRepo.findTokenByFeatureCodeAndCompanyGenId(CommonConstants.SURVEY_WIZARD_FEATURE, saveUserSurveyorBasicDetailsModel.getCompanyGenId());
				}
				
				efficiency.setUsedCredit(efficiency.getUsedCredit() + (token!=null?token:1));
				efficiencyRepo.save(efficiency);
			}

			log.info("Request: Saving Surveyor Link details userSurveyorLoginId: "
					+ saveUserSurveyorBasicDetailsModel.getCreatedBy() + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			SaveLinkDetais(userSurveyorBasicDetails);

			response.setData(userSurveyorBasicDetails);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info(
					"Respond : data save successfully for user Surveyor basic (initial) details by userSurveyorLoginId: "
							+ saveUserSurveyorBasicDetailsModel.getCreatedBy() + "  Method Name" + methodName
							+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Saving user Surveyor basic (initial) details by userSurveyorLoginId: "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	private String generateRefrenceNo(SaveUserSurveyorBasicDetailsModel saveUserSurveyorBasicDetailsModel) {
		String methodName = "generateRefrenceNo";
		String refrenceNo = "";
		try {
			log.info("Generateting RefrenceNo by userSurveyorLoginId: "
					+ saveUserSurveyorBasicDetailsModel.getCreatedBy() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			// financial year
			Calendar calendar = Calendar.getInstance();
			int currentYear = calendar.get(Calendar.YEAR);
//			int nextYearShort = (currentYear + 1) % 100;
//			String financialYear = currentYear + "-" + String.format("%02d", nextYearShort);

			// Financial year logic (April to March)
			LocalDate today = LocalDate.now();

			int startYear;
			int endYear;

			if (today.getMonthValue() >= 4) {
				// April to December
				startYear = today.getYear();
				endYear = today.getYear() + 1;
			} else {
				// January to March
				startYear = today.getYear() - 1;
				endYear = today.getYear();
			}

			String financialYear = startYear + "-" + String.format("%02d", endYear % 100);

			// code,abbrevation,counter
//          ReferenceNoCounter referenceNoCounter = referenceNoCounterRepo
//                  .findByRegCode(saveUserSurveyorBasicDetailsModel.getRegCode());

			// Change -- Aman -- Start
			ReferenceNoCounter referenceNoCounter = referenceNoCounterRepo
					.findByCreatedBy(saveUserSurveyorBasicDetailsModel.getCompanyGenId());
			// Change -- Aman -- End

			// Retrieve the top entry ordered by fileNo in descending order
//          UserSurveyorBasicDetails topEntry = userSurveyorBasicDetailsRepo.findFirstByOrderByInsuranceClaimIdDesc();

			if (referenceNoCounter != null) {
				String dateStr = currentYear + "-03-31 23:59:59";
				Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
				Timestamp updatedDtm = referenceNoCounter.getUpdatedDtm();
				Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());

				if (!updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
					referenceNoCounter.setCounter(1);
				} else {
					referenceNoCounter.setCounter(referenceNoCounter.getCounter() + 1);
				}

				// code/abbrevation/financial year/counter
				refrenceNo = referenceNoCounter.getRegCode() + "/" + referenceNoCounter.getRegAbbreviation() + "/"
						+ financialYear + "/0" + referenceNoCounter.getCounter();

				referenceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				referenceNoCounter.setUpdatedBy(saveUserSurveyorBasicDetailsModel.getCompanyGenId());
				referenceNoCounterRepo.save(referenceNoCounter);

				log.info("ReferenceNoCounter updated successfully " + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				log.error("No data found in db by  RegCode : " + saveUserSurveyorBasicDetailsModel.getRegCode()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
			}

		} catch (Exception e) {
			log.error("An error occurred while generate RefrenceNo by userSurveyorLoginId: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
		}
		return refrenceNo;
	}

	private LinkGeneratedHistory SaveLinkDetais(UserSurveyorBasicDetails userSurveyorBasicDetails) {
		String methodName = "saveBasicDetails";
		LinkGeneratedHistory linkGeneratedHistory = new LinkGeneratedHistory();

		try {
			log.info("Saving Surveyor Link details userSurveyorLoginId: " + userSurveyorBasicDetails.getCreatedBy()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			linkGeneratedHistory.setCreatedBy(userSurveyorBasicDetails.getCreatedBy());
			linkGeneratedHistory.setCompanyGenId(userSurveyorBasicDetails.getCompanyGenId());
			linkGeneratedHistory.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			linkGeneratedHistory.setInsuranceClaimId(userSurveyorBasicDetails.getInsuranceClaimId());
			linkGeneratedHistory.setLinkExpired(CommonConstants.LINK_EXPIRED_FALSE);
			linkGeneratedHistory.setLinkName(CommonConstants.LINK_TYPE);
			linkGeneratedHistory.setLink(CommonConstants.SURVEY_LINK);

			linkGeneratedHistory = linkGeneratedHistoryRepo.save(linkGeneratedHistory);

			log.info("Respond : data save successfully for Surveyor Link details userSurveyorLoginId: "
					+ userSurveyorBasicDetails.getCreatedBy() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while SSaving Surveyor Link details userSurveyorLoginId: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
		}
		return linkGeneratedHistory;
	}

	@Override
	public ResponseModel getBasicDetails(Long insuranceClaimId, String referenceNumber, String subjectMatter,
			String companyRegGenId) {
		String methodName = "getBasicDetails";
		ResponseModel response = new ResponseModel();

		try {
			UserSurveyorBasicDetails userSurveyorBasicDetails = new UserSurveyorBasicDetails();
			if (insuranceClaimId != null) {
				log.info("Finding all basic details by insuranceClaimId: " + insuranceClaimId + " And companyRegGenId: "
						+ companyRegGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
						.findByInsuranceClaimIdAndCompanyGenId(insuranceClaimId, companyRegGenId);
			} else if (!referenceNumber.isEmpty()) {
				log.info("Finding all basic details by referenceNumber: " + referenceNumber + " And companyRegGenId: "
						+ companyRegGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
						.findByReferenceNoAndCompanyGenId(referenceNumber, companyRegGenId);
			} else if (!subjectMatter.isEmpty() || subjectMatter != null) {
				log.info("Finding all basic details by asset: " + subjectMatter + " And companyRegGenId: "
						+ companyRegGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByAssetAndCompanyGenId(subjectMatter,
						companyRegGenId);
			}

			log.info("Finding Link details by insuranceClaimId: " + userSurveyorBasicDetails.getInsuranceClaimId()
					+ " And companyRegGenId: " + companyRegGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
					.findByInsuranceClaimIdAndCompanyGenId(insuranceClaimId, companyRegGenId);

			Status status = new Status();
			status = statusRepo.findByStatusId(CommonConstants.BASIC_INITIAL_DETAILS);
			userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));
			userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

			if (userSurveyorBasicDetails != null) {
				response.setMessage("Data found");
				response.setData(userSurveyorBasicDetails);
				response.setHttpStatus(HttpStatus.OK);
			}

			log.info("Respond : data founded successfully for insuranceClaimId: "
					+ userSurveyorBasicDetails.getInsuranceClaimId() + " And companyRegGenId: " + companyRegGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding all basic details by insuranceClaimId: " + e.getMessage()
					+ " And companyRegGenId: " + companyRegGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
     
	//kishore start
	@PersistenceContext
	private EntityManager entityManager;
	
	@Override
	public ResponseModel getUserSurveyorDashboard(String userSurveyorLoginId, String companyRegGenId,
	        List<String> roleId, List<String> dashboardRange, String dashboardType, String branchId) {
	    String methodName = "getUserSurveyorDashboard";
	    ResponseModel response = new ResponseModel();
	    List<AllModuleRequestResponseModel> combinedList = new ArrayList<>();

	    try {
	        boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);
	        boolean isInitiator = roleId.contains(CommonConstants.INITIATOR_ROLE);
	        boolean isIndividualSurveyor = roleId.contains(CommonConstants.INDIVIDUAL_SURVEYOR_ROLE);

	        // Build Filter Logic
	        StringBuilder motorWhere = new StringBuilder(" WHERE u.companyGenId = :companyGenId ");
	        StringBuilder cattleWhere = new StringBuilder(" WHERE u.companyGenId = :companyGenId ");

	        // Role Based Filtering
	        boolean useLoginId = false;
	        if (isInitiator || isIndividualSurveyor) {
	            motorWhere.append(" AND u.createdBy = :loginId ");
	            cattleWhere.append(" AND u.createdBy = :loginId ");
	            useLoginId = true;
	        } else if (!isAdmin) {
	            motorWhere.append(" AND u.assignTo = :loginId ");
	            cattleWhere.append(" AND u.assignTo = :loginId ");
	            useLoginId = true;
	        }

	        // Branch Filtering
	        if (branchId != null && !branchId.equalsIgnoreCase("null")) {
	            motorWhere.append(" AND u.branchId = ").append(branchId);
	            cattleWhere.append(" AND u.branchId = ").append(branchId);
	        }

	        // Dashboard Type Filtering
	        if (dashboardType.equalsIgnoreCase("closed")) {
	            motorWhere.append(" AND u.currentStatus = 26 ");
	            cattleWhere.append(" AND u.currentStatus = 26 ");
	        } else if (dashboardType.equalsIgnoreCase("cancel")) {
	            motorWhere.append(" AND u.currentStatus = 30 ");
	            cattleWhere.append(" AND u.currentStatus = 30 ");
	        } else if (dashboardType.equalsIgnoreCase("pending")) {
	            motorWhere.append(" AND u.currentStatus NOT IN (26, 30) ");
	            cattleWhere.append(" AND u.currentStatus NOT IN (26, 30) ");
	        }

	        // 1. Fetch Motor Data
	        TypedQuery<AllModuleRequestResponseModel> mQuery = entityManager.createQuery(QueryConstants.MOTER_QUERY + motorWhere.toString(), AllModuleRequestResponseModel.class);
	        mQuery.setParameter("companyGenId", companyRegGenId);
	        if (useLoginId) mQuery.setParameter("loginId", userSurveyorLoginId); 
	        combinedList.addAll(mQuery.getResultList());

	        // 2. Fetch Cattle Data
	        TypedQuery<AllModuleRequestResponseModel> cQuery = entityManager.createQuery(QueryConstants.CATTLE_QUERY + cattleWhere.toString(), AllModuleRequestResponseModel.class);
	        cQuery.setParameter("companyGenId", companyRegGenId);
	        if (useLoginId) cQuery.setParameter("loginId", userSurveyorLoginId); 
	        combinedList.addAll(cQuery.getResultList());

	        // 3. Calculate Count
	        Query mCountQuery = entityManager.createQuery(QueryConstants.MOTER_COUNT_QUERY + motorWhere.toString());
	        mCountQuery.setParameter("companyGenId", companyRegGenId);
	        if (useLoginId) mCountQuery.setParameter("loginId", userSurveyorLoginId);
	        long mCount = (long) mCountQuery.getSingleResult();
	                        
	        Query cCountQuery = entityManager.createQuery(QueryConstants.CATTLE_COUNT_QUERY + cattleWhere.toString());
	        cCountQuery.setParameter("companyGenId", companyRegGenId);
	        if (useLoginId) cCountQuery.setParameter("loginId", userSurveyorLoginId);
	        long cCount = (long) cCountQuery.getSingleResult();

	        // 4. Sort and Paginate
	        combinedList.sort(
	        	    Comparator.comparing(
	        	        AllModuleRequestResponseModel::getCreatedDate,
	        	        Comparator.nullsLast(Comparator.reverseOrder())
	        	    )
	        	);
	        int start = Integer.parseInt(dashboardRange.get(0));
	        int end = Integer.parseInt(dashboardRange.get(1));
	        int limit = Math.min(end, combinedList.size());
	        List<AllModuleRequestResponseModel> pagedList = (start < combinedList.size()) ? combinedList.subList(start, limit) : new ArrayList<>();

	        Map<String, Object> result = new HashMap<>();
	        result.put("data", pagedList);
	        result.put("totalCount", mCount + cCount);

	        response.setData(result);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Global Dashboard Data Found");

	    } catch (Exception e) {
	        log.error("Error in getUserSurveyorDashboard: " + e.getMessage());
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }
	    return response;
	}
    //kishore end
	@Override
public ResponseModel updateBasicDetails(
        SaveUserSurveyorBasicDetailsModel saveUserSurveyorBasicDetailsModel) {

    String methodName = "updateBasicDetails";
    ResponseModel response = new ResponseModel();

    try {

        log.info("Update user Surveyor basic details by userSurveyorLoginId: "
                + saveUserSurveyorBasicDetailsModel.getCreatedBy()
                + " Method Name: " + methodName
                + " Class: " + this.getClass());

        // OLD and NEW Reference Number
        String oldReferenceNo = saveUserSurveyorBasicDetailsModel.getOldReferenceNo();
        String newReferenceNo = saveUserSurveyorBasicDetailsModel.getReferenceNo();

        if (newReferenceNo == null || newReferenceNo.trim().isEmpty()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Reference Number is required");
            return response;
        }
        newReferenceNo = newReferenceNo.trim();

        // Sirf tab check karo jab reference number change hua ho
        if (!newReferenceNo.equals(oldReferenceNo)) {

            boolean existsInMotor = userSurveyorBasicDetailsRepo.existsByReferenceNo(newReferenceNo);
            boolean existsInCattle = cattleIntimationDetailsRepo.existsByReferenceNo(newReferenceNo);

            if (existsInMotor || existsInCattle) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Reference Number already exists: " + newReferenceNo);
                return response;
            }
        }
      

        UserSurveyorBasicDetails userSurveyorBasicDetails =
                userSurveyorBasicDetailsRepo
                        .findByReferenceNo(oldReferenceNo);

        if (userSurveyorBasicDetails != null) {


            BeanUtils.copyProperties(
                    saveUserSurveyorBasicDetailsModel,
                    userSurveyorBasicDetails,
                    "insuranceClaimId",
                    "companyGenId",
                    "createdBy",
                    "oldReferenceNo"
            );


            userSurveyorBasicDetails.setReferenceNo(newReferenceNo);

            userSurveyorBasicDetails.setUpdateDate(
                    new Timestamp(System.currentTimeMillis())
            );


            try {

                VehicleDetails vehicleNo =
                        vehicleDetailsRepo.findByInsurenceGenId(
                                userSurveyorBasicDetails.getInsuranceClaimId()
                        );

                if (vehicleNo != null) {

                    vehicleNo.setRegNo(
                            saveUserSurveyorBasicDetailsModel.getAsset()
                    );

                    vehicleDetailsRepo.save(vehicleNo);
                }

            } catch (Exception e) {

                response.setMessage(
                        "Vehicle Details Error: "
                                + e.getLocalizedMessage()
                );
            }


            try {

                PolicyDetails policydetails =
                        policyDetailsRepo.findByInsurenceGenIdAndCompanyGenId(
                                userSurveyorBasicDetails.getInsuranceClaimId(),
                                userSurveyorBasicDetails.getCompanyGenId()
                        );

                if (policydetails != null) {

                    SimpleDateFormat sdf =
                            new SimpleDateFormat("yyyy-MM-dd");

                    if (saveUserSurveyorBasicDetailsModel
                            .getPolicyStartDate() != null
                            && !saveUserSurveyorBasicDetailsModel
                            .getPolicyStartDate()
                            .toString()
                            .trim()
                            .isEmpty()) {

                        policydetails.setPolicyFrom(
                                sdf.format(
                                        saveUserSurveyorBasicDetailsModel
                                                .getPolicyStartDate()
                                )
                        );
                    }

                    if (saveUserSurveyorBasicDetailsModel
                            .getPolicyEndDate() != null
                            && !saveUserSurveyorBasicDetailsModel
                            .getPolicyEndDate()
                            .toString()
                            .trim()
                            .isEmpty()) {

                        policydetails.setPolicyTo(
                                sdf.format(
                                        saveUserSurveyorBasicDetailsModel
                                                .getPolicyEndDate()
                                )
                        );
                    }

                    policydetails.setPolicyNo(
                            saveUserSurveyorBasicDetailsModel.getPolicyNo()
                    );

                    policydetails.setClaimNo(
                            saveUserSurveyorBasicDetailsModel.getClaimNo()
                    );

                    policydetails.setAddress(
                            saveUserSurveyorBasicDetailsModel
                                    .getInsuredAddress()
                    );

                    policydetails.setInsuredName(
                            saveUserSurveyorBasicDetailsModel
                                    .getInsuredName()
                    );

                    policyDetailsRepo.save(policydetails);
                }

            } catch (Exception e) {

                response.setMessage(
                        "Policy Details Error: "
                                + e.getLocalizedMessage()
                );
            }


            userSurveyorBasicDetails.setAssignTo(
                    saveUserSurveyorBasicDetailsModel
                            .getAssistantEmail()
            );


            userSurveyorBasicDetails =
                    userSurveyorBasicDetailsRepo.save(
                            userSurveyorBasicDetails
                    );

            response.setData(userSurveyorBasicDetails);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Data updated Successfully");

            log.info(
                    "Respond: data updated successfully for user Surveyor basic details"
                            + " by userSurveyorLoginId: "
                            + saveUserSurveyorBasicDetailsModel.getCreatedBy()
                            + " Method Name: "
                            + methodName
                            + " Class: "
                            + this.getClass()
            );

        } else {


            response.setHttpStatus(HttpStatus.NOT_FOUND);

            response.setMessage(
                    "No data found against  Reference Number: "
                            + oldReferenceNo
            );

            log.info(
                    "No data found against Reference Number: "
                            + oldReferenceNo
            );
        }

    } catch (Exception e) {

        log.error(
                "An error occurred while updating user Surveyor basic details: "
                        + e.getMessage()
                        + " Method Name: "
                        + methodName
                        + " Class: "
                        + this.getClass()
        );

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
                "Error : " + e.getLocalizedMessage()
        );
    }

    return response;
}

	@Override
	public ResponseModel assignForApproval(AssignApprovalModel assignApprovalModel) {
		String methodName = "assignForApproval";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Update user Surveyor details for assign approbal by LoginId: " + assignApprovalModel.getUserId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
					.findByInsuranceClaimId(assignApprovalModel.getInsuranceClaimId());
			if (userSurveyorBasicDetails != null) {
				userSurveyorBasicDetails.setBranchId(assignApprovalModel.getBranchId());
				userSurveyorBasicDetails.setBranch(assignApprovalModel.getBranch());
				;
				userSurveyorBasicDetails.setSurveyor(assignApprovalModel.getSurveyor());
				userSurveyorBasicDetails.setSurveyorEmail(assignApprovalModel.getSurveyorEmail());
				userSurveyorBasicDetails.setAssignTo(assignApprovalModel.getSurveyorEmail());
				userSurveyorBasicDetails.setUpdateDate(new Timestamp(System.currentTimeMillis()));

				userSurveyorBasicDetails.setCurrentStatus(CommonConstants.SUBMIT_FOR_APPROVAL);

				userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);

				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data updated Successfully");

				log.info(
						"Respond : data updated successfully for user Surveyor details for assign approbal by LoginId: "
								+ assignApprovalModel.getUserId() + "  Method Name" + methodName + " Class : "
								+ this.getClass());
			}
		} catch (Exception e) {
			log.error("An error occurred while updating user Surveyor details for assign approbal by LoginId: "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	// Change -- Aman -- Start
	@Override
	public ResponseModel getToadyDashboardData(String userSurveyorLoginId, String companyRegGenId, List<String> roleId,
			List<String> dashboardRange, String branchId) {
		String methodName = "getToadyDashboardData";
		ResponseModel response = new ResponseModel();
		List<UserSurveyorBasicDetails> userSurveyorBasicDetailsListRespond = new ArrayList<>();

		try {

			boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);
			boolean isInitiator = roleId.contains(CommonConstants.INITIATOR_ROLE);

			// Extract offset and limit from dashboardRange
			int offset = Integer.parseInt(dashboardRange.get(0)); // e.g., 0
			int limit = Integer.parseInt(dashboardRange.get(1));

			Long branchIdLong = null;
			if (!branchId.equalsIgnoreCase("null")) {
				branchIdLong = Long.parseLong(branchId);
			}

			LocalDate today = LocalDate.now();

			// Initiator
			if (isInitiator) {

				log.info("Request : Finding All Today Dashboard data for Initiator userSurveyorLoginId: "
						+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
						+ " dashboardRange: " + dashboardRange + " and branchId: " + branchId + "  Method Name"
						+ methodName + " Class : " + this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByCreatedByAndCompanyGenIdAndBranchIdAndCreatedTodayOrderByInsuranceClaimIdDesc(
								userSurveyorLoginId, companyRegGenId, offset, limit, branchIdLong, today);

				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
				// Admin -- company-genId
			}
			if (isAdmin) {
				log.info("Request : Finding All Today Dashboard data for Admin userSurveyorLoginId: "
						+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
						+ " dashboardRange: " + dashboardRange + " and branchId: " + branchId + "  Method Name"
						+ methodName + " Class : " + this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByCompanyGenIdAndBranchIdAndCreatedTodayOrderByInsuranceClaimIdDesc(companyRegGenId,
								offset, limit, branchIdLong, today);

				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
//          Other than Initiator & Admin -- means Assign dept -- Backoffice && Surveyor
			}
			if (!isInitiator || !isAdmin) {

				log.info("Request: Finding all Today request for Assign dept by LoginId: " + userSurveyorLoginId
						+ " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId + " dashboardRange: "
						+ dashboardRange + " and branchId: " + branchId + "  Method Name" + methodName + " Class : "
						+ this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByAssignToAndCompanyGenIdAndBranchIdAndCreatedTodayOrderByInsuranceClaimIdDesc(
								userSurveyorLoginId, companyRegGenId, offset, limit, branchIdLong, today);
				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
			}

			response.setMessage("Data found");
			response.setData(userSurveyorBasicDetailsListRespond);
			response.setHttpStatus(HttpStatus.OK);

			log.info("Respond : data founded successfully for Today by userSurveyorLoginId: " + userSurveyorLoginId
					+ " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId + " dashboardRange: "
					+ dashboardRange + " and branchId: " + branchId + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding all Today request by userSurveyorLoginId: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	// Change -- Aman -- End

//  Change -- Aman -- Start -28-08-25
	@Override
	public ResponseModel getAllDashboardDataBySearch(String userSurveyorLoginId, String companyRegGenId,
			List<String> roleId, String branchId, String searchText) {
		String methodName = "getAllDashboardDataBySearch";
		ResponseModel response = new ResponseModel();
		List<UserSurveyorBasicDetails> userSurveyorBasicDetailsListRespond = new ArrayList<>();

		try {

			boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);
			boolean isInitiator = roleId.contains(CommonConstants.INITIATOR_ROLE);

			Long branchIdLong = null;
			if (!branchId.equalsIgnoreCase("null")) {
				branchIdLong = Long.parseLong(branchId);
			}

			// Initiator
			if (isInitiator) {

				log.info("Request : Finding All Dashboard Data By Search by for Initiator userSurveyorLoginId: "
						+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
						+ " for text: " + searchText + " and branchId: " + branchId + "  Method Name" + methodName
						+ " Class : " + this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByCreatedByAndCompanyGenIdAndBranchIdOrderByInsuranceClaimIdDesc(userSurveyorLoginId,
								companyRegGenId, branchIdLong, searchText);

				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
				// Admin -- company-genId
			}
			if (isAdmin) {
				log.info("Request : Finding All Dashboard Data By Search by for Admin userSurveyorLoginId: "
						+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
						+ " for text: " + searchText + " and branchId: " + branchId + "  Method Name" + methodName
						+ " Class : " + this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByCompanyGenIdAndBranchIdOrderByInsuranceClaimIdDesc(companyRegGenId, branchIdLong,
								searchText);

				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
//          Other than Initiator & Admin -- means Assign dept -- Backoffice && Surveyor
			}
			if (!isInitiator || !isAdmin) {

				log.info("Request: Finding All Dashboard Data By Search by for Assign dept by LoginId: "
						+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
						+ " for text: " + searchText + " and branchId: " + branchId + "  Method Name" + methodName
						+ " Class : " + this.getClass());

				List<UserSurveyorBasicDetails> userSurveyorBasicDetailsList = userSurveyorBasicDetailsRepo
						.findByAssignToAndCompanyGenIdAndBranchIdOrderByInsuranceClaimIdDesc(userSurveyorLoginId,
								companyRegGenId, branchIdLong, searchText);
				if (userSurveyorBasicDetailsList.size() > 0) {

					for (UserSurveyorBasicDetails userSurveyorBasicDetails : userSurveyorBasicDetailsList) {
						Status status = new Status();
						status = statusRepo.findByStatusId(userSurveyorBasicDetails.getCurrentStatus());

						userSurveyorBasicDetails.setStatus(String.valueOf(status.getDescription()));

						log.info("Finding Link details by insuranceClaimId: "
								+ userSurveyorBasicDetails.getInsuranceClaimId() + "  Method Name" + methodName
								+ " Class : " + this.getClass());
						List<LinkGeneratedHistory> linkGeneratedHistory = linkGeneratedHistoryRepo
								.findByInsuranceClaimIdAndCompanyGenId(userSurveyorBasicDetails.getInsuranceClaimId(),
										userSurveyorBasicDetails.getCompanyGenId());
						userSurveyorBasicDetails.setLinkGeneratedHistory(linkGeneratedHistory);

						userSurveyorBasicDetailsListRespond.add(userSurveyorBasicDetails);

					}

				}
			}

			response.setMessage("Data found");
			response.setData(userSurveyorBasicDetailsListRespond);
			response.setHttpStatus(HttpStatus.OK);

			log.info("Respond : data founded successfully for All Dashboard Data By Search by userSurveyorLoginId: "
					+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
					+ " for text: " + searchText + " and branchId: " + branchId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding All Dashboard Data By Search by userSurveyorLoginId: "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
//  Change -- Aman -- End -28-08-25

//  Change -- Aman -- Start -01-09-25 
	@Override
	public ResponseModel getAllPhotoForAiCaseWise(String startDate, String endDate) {
		String methodName = "getAllPhotoForAiCaseWise";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Finding All Photo for Ai from PhotoPendingAi startDate: " + startDate + " endDate: "
					+ endDate + methodName + " Class : " + this.getClass());

			// Parse String dates to Timestamp with time set to 00:00:00 ---- yyyy-MM-dd
			DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

			Timestamp startDateTimestamp = null;
			Timestamp endDateTimestamp = null;

			if (startDate != null && !startDate.trim().isEmpty()) {
				LocalDate parsed = LocalDate.parse(startDate, formatter);
				startDateTimestamp = Timestamp.valueOf(parsed.atStartOfDay());
			}

			if (endDate != null && !endDate.trim().isEmpty()) {
				LocalDate parsed = LocalDate.parse(endDate, formatter);
				endDateTimestamp = Timestamp.valueOf(parsed.atTime(LocalTime.MAX));
			}
			// Fetch data from repository
			List<PhotoPendingAi> photoPendingAiDataList = photoPendingAiRepo
					.findAllByUploadTimeRange(startDateTimestamp, endDateTimestamp);

			// Change -- Aman -- Start -04-09-25
			List<Map<String, Object>> result = photoPendingAiDataList.stream()
					.filter(p -> p.getInsurenceGenId() != null)
					.collect(Collectors.groupingBy(PhotoPendingAi::getInsurenceGenId)).entrySet().stream()
					// ✅ Filter only allowed statuses before mapping
					.filter(entry -> {
						Long insurenceGenId = entry.getKey();
						UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
								.findByInsuranceClaimId(insurenceGenId);

						Set<Integer> allowedStatuses = Set.of(1, 2, 3, 4, 5, 6, 12);

						return userSurveyorBasicDetails != null
								&& !allowedStatuses.contains(userSurveyorBasicDetails.getCurrentStatus());
					}).map(entry -> {
						Map<String, Object> map = new LinkedHashMap<>();
						Long insurenceGenId = entry.getKey();
						System.out.println(insurenceGenId);

						UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
								.findByInsuranceClaimId(insurenceGenId);

						// Group level fields
						map.put("insurenceGenId", insurenceGenId);

						// Vehicle details
						VehicleDetails vehicleDetails = vehicleDetailsRepo.findByInsurenceGenId(insurenceGenId);
						map.put("vehicleDetails", vehicleDetails);

						// Damage details
						List<DamageDetails> damageDetailsList = damageDetailsRepo.findByInsurenceGenId(insurenceGenId);
						List<PartDescriptionDTO> partDescriptionList = new ArrayList<>();
						for (DamageDetails row : damageDetailsList) {
							partDescriptionList.add(new PartDescriptionDTO(row.getPartsName(), row.getDescription()));
						}
						map.put("DamageDetails", partDescriptionList);

						// Loss assessment (Final survey)
						List<Object[]> assemblyList = assemblyDetailsRepo.findByInsurenceGenId(insurenceGenId);
						List<AssemblyDTO> lossAssessmentList = new ArrayList<>();
						for (Object[] row : assemblyList) {
							lossAssessmentList
									.add(new AssemblyDTO((String) row[0], (BigDecimal) row[1], (BigDecimal) row[2]));
						}
						map.put("lossAssessmentList", lossAssessmentList);

						// Photos (list of PhotoPendingAi)
						map.put("photos", entry.getValue());

						return map;
					}).toList();

			// Change -- Aman -- End -04-09-25

			response.setMessage("Data found");
			response.setData(result);
			response.setHttpStatus(HttpStatus.OK);

			log.info("Respond: Data retrieved successfully All Photo for Ai from PhotoPendingAi startDate: " + startDate
					+ " endDate: " + endDate + methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while retrieving data All Photo for Ai from PhotoPendingAi", e.getMessage());
			// response.setMessage("Error retrieving data");
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		}
		return response;
	}
//  Change -- Aman -- End -01-09-25 

//  Change -- Aman -- Start -04-09-25     
	public class PartDescriptionDTO {
		private String partName;
		private String description;

		public PartDescriptionDTO(String partName, String description) {
			this.partName = partName;
			this.description = description;
		}

		public String getPartName() {
			return partName;
		}

		public String getDescription() {
			return description;
		}

	}

	public static class AssemblyDTO {
		private String assemblyName;
		private BigDecimal estimated;
		private BigDecimal assessed;

		public AssemblyDTO(String assemblyName, BigDecimal estimated, BigDecimal assessed) {
			this.assemblyName = assemblyName;
			this.estimated = estimated;
			this.assessed = assessed;
		}

		public String getAssemblyName() {
			return assemblyName;
		}

		public BigDecimal getEstimated() {
			return estimated;
		}

		public BigDecimal getAssessed() {
			return assessed;
		}
	}

//  Change -- Aman -- End -04-09-25 

	@Override
	public ResponseModel deleteAllPhotoAfterAiRecive(List<Long> insurenceGenIds) {
		String methodName = "deleteAllPhotoAfterAiRecive";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Deleting All Photo After Ai Recive for PhotoPendingAi insurenceGenIds: "
					+ insurenceGenIds + methodName + " Class : " + this.getClass());

			// Deleting data from repository
			int deletedCount = photoPendingAiRepo.deleteByInsurenceGenIds(insurenceGenIds);

			response.setMessage("Deleted " + deletedCount + " records successfully");
			response.setHttpStatus(HttpStatus.OK);

			log.info("Respond : Data Deleted Successfully All Photo After Ai Recive for insurenceGenIds: "
					+ insurenceGenIds + methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Deleting All Photo After Ai Recive for PhotoPendingAi insurenceGenIds: "
					+ insurenceGenIds + methodName + " Class : " + this.getClass());

			response.setMessage("Error deleting in data");
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		}
		return response;
	}

	// change --parikshit -- start -15-09-2025

	@Override
	public ResponseModel checkDuplicateBasicDetailsByClaimNo(String claimNo) {
		String methodName = "checkDuplicateBasicDetailsByClaimNo";
		ResponseModel response = new ResponseModel();

		try {

			log.info(
					"Request : find BasicDetails By ClaimNo : " + claimNo + methodName + " Class : " + this.getClass());
			claimNo = claimNo.trim();
			UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByClaimNo(claimNo);

			if (userSurveyorBasicDetails == null) {
				response.setMessage("No Data found by ClaimNo : " + claimNo);
				response.setHttpStatus(HttpStatus.OK);

				log.info("Respond : No Duplicate Data found By ClaimNo " + claimNo + methodName + " Class : "
						+ this.getClass());
			} else {
				response.setMessage("Claim Already Exist");
				response.setHttpStatus(HttpStatus.CONFLICT);

				log.info("Respond : Duplicate BasicDetails found By ClaimNo " + claimNo + methodName + " Class : "
						+ this.getClass());
			}

		} catch (Exception e) {
			log.error("An error occurred checking Duplicate BasicDetails By ClaimNo" + claimNo + methodName
					+ " Class : " + this.getClass());

			// response.setMessage("Error deleting checking Duplicate BasicDetails");
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		}
		return response;
	}

	// change --parikshit -- end -15-09-2025

//Change -- Aman -- Start
//  @Override
//  public ResponseModel linkGeneratedForSurvey(String companyRegGenId, Long insuranceClaimId) {
//      String methodName = "linkGeneratedForSurvey";
//      ResponseModel response = new ResponseModel();
//
//      try {
//          log.info("Saving data for link is generated for survey for companyRegGenId: " + companyRegGenId + " insuranceClaimId: " 
//                  + insuranceClaimId + " Method Name" + methodName + " Class : " + this.getClass());
//
//          UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByInsuranceClaimIdAndCompanyGenId(insuranceClaimId,companyRegGenId);
//          if (userSurveyorBasicDetails != null) {
//              
//              userSurveyorBasicDetails.setLinkGenerated(true);
//              userSurveyorBasicDetails.setUpdateDate(new Timestamp(System.currentTimeMillis()));
//              
//              userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);
//      
//              response.setHttpStatus(HttpStatus.OK);
//              response.setMessage("Data updated Successfully");
//              
//              log.info(
//                      "Respond : data updated successfully for link is generated for survey for companyRegGenId: "
//                              +  companyRegGenId + " insuranceClaimId: " + insuranceClaimId + "  Method Name" + methodName
//                              + " Class : " + this.getClass());
//          }
//      }catch (Exception e) {
//          log.error("An error occurred while Saving data for link is generated for survey for companyRegGenId: "
//                  + e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
//      }
//      return response;
//  }
	// Change -- Aman -- End

	// change --aayush -- start -7-03-2026

	@Override
	public ResponseModel saveSurveyLinks(SurveyLinkModel request) {

		ResponseModel response = new ResponseModel();

		try {

			SurveyLinks entity = surveyLinksRepo.findByReferenceNo(request.getReferenceNo());

			if (entity == null) {
				entity = new SurveyLinks();
			}

			entity.setReferenceNo(request.getReferenceNo());
			entity.setSurveyLink(request.getSurveyLink());
			entity.setPhotoWizardLink(request.getPhotoWizardLink());

			surveyLinksRepo.save(entity);

			response.setHttpStatus("SUCCESS");
			response.setMessage("Survey links saved successfully");

		} catch (Exception e) {

			response.setHttpStatus("FAILED");
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error saving survey links");
			e.printStackTrace();

		}

		return response;
	}

	// change --aayush -- end -7-03-2026

	@Override
	public ResponseModel cancelRequest(cancelRequestModel request) {

		ResponseModel response = new ResponseModel();

		try {

			if (request.getReferenceNo() == null || request.getDescription() == null) {
				response.setHttpStatus("FAILED");
				response.setMessage("ReferenceNo or Description is missing");
				return response;
			}

			UserSurveyorBasicDetails user = userSurveyorBasicDetailsRepo.findByReferenceNo(request.getReferenceNo());

			if (user == null) {
				response.setHttpStatus("FAILED");
				response.setMessage("Reference number not found");
				return response;
			}

			Status status = statusRepo.findByDescription(request.getDescription());

			if (status == null) {
				response.setHttpStatus("FAILED");
				response.setMessage("Invalid description");
				return response;
			}

			user.setCurrentStatus(status.getStatusId());

			user.setUpdateDate(new java.sql.Timestamp(System.currentTimeMillis()));

			user.setUpdatedBy(request.getUserName());
			userSurveyorBasicDetailsRepo.save(user);

			Map<String, Object> data = new HashMap<>();
			data.put("referenceNo", user.getReferenceNo());
			data.put("status", status.getDescription());

			response.setHttpStatus("SUCCESS");
			response.setMessage("Request cancelled successfully");
			response.setData(data);

		} catch (Exception e) {

			response.setHttpStatus("FAILED");
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error while updating status");
			e.printStackTrace();
		}

		return response;
	}
	
	@Override
	public ResponseModel getInsurerSurveyorDashboard(
	        String userSurveyorLoginId,
	        String companyRegGenId,
	        List<String> roleId,
	        List<String> dashboardRange,
	        String dashboardType,
	        String branchId,
	        String fullName,
	        List<String> assignedCompanyGenIds,String selectedCompanyGenId) {
	    String methodName = "getUserSurveyorDashboard";
	    ResponseModel response = new ResponseModel();
	    List<AllModuleRequestResponseModel> combinedList = new ArrayList<>();

	    try {
	       boolean isRole008 = roleId != null && roleId.contains("008");

if (!isRole008 &&
        (assignedCompanyGenIds == null || assignedCompanyGenIds.isEmpty())) {

    Map<String, Object> result = new HashMap<>();
    result.put("data", new ArrayList<>());
    result.put("totalCount", 0);

    response.setData(result);
    response.setHttpStatus(HttpStatus.OK);
    response.setMessage("No companies assigned to this insurer");
    return response;
}

boolean hasInsurerName = fullName != null
        && !fullName.trim().isEmpty()
        && !"null".equalsIgnoreCase(fullName.trim());
boolean hasSelectedCompany = isRole008
&& selectedCompanyGenId != null
&& !selectedCompanyGenId.trim().isEmpty()
&& !"null".equalsIgnoreCase(selectedCompanyGenId.trim());

StringBuilder motorWhere = new StringBuilder(" WHERE 1=1 ");
StringBuilder cattleWhere = new StringBuilder(" WHERE 1=1 ");

if (!isRole008) {

    motorWhere.append(" AND u.companyGenId IN :assignedCompanyGenIds ");
    cattleWhere.append(" AND u.companyGenId IN :assignedCompanyGenIds ");

    if (hasInsurerName) {
        motorWhere.append(
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) "
        );

        cattleWhere.append(
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) "
        );
    }
}
if (hasSelectedCompany) {
    motorWhere.append(" AND u.companyGenId = :selectedCompanyGenId ");
    cattleWhere.append(" AND u.companyGenId = :selectedCompanyGenId ");
}

 if (branchId != null
&& !branchId.trim().isEmpty()
&& !"null".equalsIgnoreCase(branchId.trim())) {

motorWhere.append(" AND u.branchId = :branchId");
cattleWhere.append(" AND u.branchId = :branchId");
}
if (dashboardType != null) {
    if (dashboardType.equalsIgnoreCase("closed")) {
        motorWhere.append(" AND u.currentStatus = 26 ");
        cattleWhere.append(" AND u.currentStatus = 26 ");
    } else if (dashboardType.equalsIgnoreCase("cancel")) {
        motorWhere.append(" AND u.currentStatus = 30 ");
        cattleWhere.append(" AND u.currentStatus = 30 ");
    } else if (dashboardType.equalsIgnoreCase("pending")) {
        motorWhere.append(" AND u.currentStatus NOT IN (26, 30) ");
        cattleWhere.append(" AND u.currentStatus NOT IN (26, 30) ");
    }
    
}

	        TypedQuery<AllModuleRequestResponseModel> mQuery =
    entityManager.createQuery(
        QueryConstants.MOTER_QUERY + motorWhere.toString(),
        AllModuleRequestResponseModel.class
    );

if (!isRole008) {
    mQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

    if (hasInsurerName) {
        mQuery.setParameter("fullName", fullName.trim());
    }
}
if (branchId != null && !branchId.trim().isEmpty()
        && !"null".equalsIgnoreCase(branchId.trim())) {
    mQuery.setParameter("branchId", branchId.trim());
}
if (hasSelectedCompany) {
    mQuery.setParameter("selectedCompanyGenId", selectedCompanyGenId.trim());
}

combinedList.addAll(mQuery.getResultList());

	        TypedQuery<AllModuleRequestResponseModel> cQuery =
    entityManager.createQuery(
        QueryConstants.CATTLE_QUERY + cattleWhere.toString(),
        AllModuleRequestResponseModel.class
    );

if (!isRole008) {
    cQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

    if (hasInsurerName) {
        cQuery.setParameter("fullName", fullName.trim());
    }
}
if (branchId != null && !branchId.trim().isEmpty()
        && !"null".equalsIgnoreCase(branchId.trim())) {
    cQuery.setParameter("branchId", branchId.trim());
}
if (hasSelectedCompany) {
    cQuery.setParameter("selectedCompanyGenId", selectedCompanyGenId.trim());
}
combinedList.addAll(cQuery.getResultList());

	       Query mCountQuery = entityManager.createQuery(
    QueryConstants.MOTER_COUNT_QUERY + motorWhere.toString()
);

if (!isRole008) {
    mCountQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

    if (hasInsurerName) {
        mCountQuery.setParameter("fullName", fullName.trim());
    }
}if (branchId != null && !branchId.trim().isEmpty()
        && !"null".equalsIgnoreCase(branchId.trim())) {
    mCountQuery.setParameter("branchId", branchId.trim());
}
if (hasSelectedCompany) {
    mCountQuery.setParameter("selectedCompanyGenId", selectedCompanyGenId.trim());
}
long mCount = ((Number) mCountQuery.getSingleResult()).longValue();
	                        
	        Query cCountQuery = entityManager.createQuery(
    QueryConstants.CATTLE_COUNT_QUERY + cattleWhere.toString()
);

if (!isRole008) {
    cCountQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

    if (hasInsurerName) {
        cCountQuery.setParameter("fullName", fullName.trim());
    }
}
if (branchId != null && !branchId.trim().isEmpty()
        && !"null".equalsIgnoreCase(branchId.trim())) {
    cCountQuery.setParameter("branchId", branchId.trim());
}
if (hasSelectedCompany) {
    cCountQuery.setParameter("selectedCompanyGenId", selectedCompanyGenId.trim());
}

long cCount = ((Number) cCountQuery.getSingleResult()).longValue();

	        // 4. Sort and Paginate
combinedList.sort(
	    Comparator.comparing(
	        AllModuleRequestResponseModel::getCreatedDate,
	        Comparator.nullsLast(Comparator.reverseOrder())
	    )
	);
	        int start = Integer.parseInt(dashboardRange.get(0));
	        int end = Integer.parseInt(dashboardRange.get(1));
	        int limit = Math.min(end, combinedList.size());
	        List<AllModuleRequestResponseModel> pagedList = (start < combinedList.size()) ? combinedList.subList(start, limit) : new ArrayList<>();

	        Map<String, Object> result = new HashMap<>();
	        result.put("data", pagedList);
	        result.put("totalCount", mCount + cCount);

	        response.setData(result);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Global Dashboard Data Found");

	    } catch (Exception e) {
	        log.error("Error in getUserSurveyorDashboard: " + e.getMessage());
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }
	    return response;
	}
	
	@Override
	public ResponseModel getInsurerAllDashboardDataBySearch(
	        String userSurveyorLoginId,
	        String companyRegGenId,
	        List<String> roleId,
	        String branchId,
	        String searchText,
	        String fullName,
	        String searchCriteria,
	        List<String> assignedCompanyGenIds) {
		String methodName = "getInsurerAllDashboardDataBySearch";
		ResponseModel response = new ResponseModel();
		List<AllModuleRequestResponseModel> userSurveyorBasicDetailsListRespond = new ArrayList<>();
		try {
			boolean isRole008 = roleId != null && roleId.contains("008");

if (!isRole008 &&
        (assignedCompanyGenIds == null || assignedCompanyGenIds.isEmpty())) {

    response.setMessage("No companies assigned to this insurer");
    response.setData(new ArrayList<>());
    response.setHttpStatus(HttpStatus.OK);
    return response;
}
			
Long branchIdLong = null;

if (branchId != null
        && !branchId.trim().isEmpty()
        && !"null".equalsIgnoreCase(branchId.trim())) {
    branchIdLong = Long.parseLong(branchId.trim());
}

boolean hasInsurerName = fullName != null
        && !fullName.trim().isEmpty()
        && !"null".equalsIgnoreCase(fullName.trim());

StringBuilder motorWhere = new StringBuilder(" WHERE 1=1 ");

StringBuilder cattleWhere = new StringBuilder(" WHERE 1=1 ");

if (!isRole008) {

    motorWhere.append(
        " AND u.companyGenId IN :assignedCompanyGenIds "
    );

    cattleWhere.append(
        " AND u.companyGenId IN :assignedCompanyGenIds "
    );

    if (hasInsurerName) {

        motorWhere.append(
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) "
        );

        cattleWhere.append(
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) "
        );
    }
}

// Optional branch filter
if (branchIdLong != null) {
    motorWhere.append(" AND u.branchId = :branchId ");
    cattleWhere.append(" AND u.branchId = :branchId ");
}

String criteria = searchCriteria == null
        ? ""
        : searchCriteria.trim().toLowerCase();

String selectedValue = searchText == null
        ? ""
        : searchText.trim();

boolean isDepartmentFilter = "department".equals(criteria);
boolean isTypeFilter = "type".equals(criteria);

String departmentType = selectedValue.toLowerCase();

// Department filter
if (!selectedValue.isEmpty() && isDepartmentFilter) {

    if ("MOTOR".equalsIgnoreCase(selectedValue)) {
        motorWhere.append(
            " AND UPPER(TRIM(COALESCE(u.department, ''))) = 'MOTOR' "
        );
    } else {
        if ("ENGINEERING".equalsIgnoreCase(selectedValue)) {
            departmentType = "liability";
        }

        cattleWhere.append(
            " AND LOWER(TRIM(COALESCE(u.nonMotorType, ''))) = :departmentType "
        );
    }

}
// Type filter
else if (!selectedValue.isEmpty() && isTypeFilter) {

    motorWhere.append(
        " AND LOWER(TRIM(COALESCE(v.vehicleType, ''))) = LOWER(:filterValue) "
    );

    cattleWhere.append(
        " AND LOWER(TRIM(COALESCE(u.nonMotorType, ''))) = LOWER(:filterValue) "
    );

}
// Normal text search
else if (!selectedValue.isEmpty()) {

    motorWhere.append(
        " AND (LOWER(COALESCE(u.referenceNo, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.insuredName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.policyNo, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.asset, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingOfficeName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingOfficeAddress, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingOfficeCode, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingOfficeName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingOfficeAddress, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingOfficeCode, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.surveyor, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.branch, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.department, '')) LIKE LOWER(:searchText))"
    );

    cattleWhere.append(
        " AND (LOWER(COALESCE(u.referenceNo, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.insuredName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.policyNo, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.assetDetail, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingOfficeName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingOffice, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.deputingAddress, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingOfficeName, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingOffice, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.underwritingAddress, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.surveyor, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.branch, '')) LIKE LOWER(:searchText)"
      + " OR LOWER(COALESCE(u.nonMotorType, '')) LIKE LOWER(:searchText))"
    );
}

// MOTOR QUERY
boolean fetchMotor = !isDepartmentFilter
        || "MOTOR".equalsIgnoreCase(selectedValue);

if (fetchMotor) {

    TypedQuery<AllModuleRequestResponseModel> motorQuery =
            entityManager.createQuery(
                    QueryConstants.MOTER_QUERY + motorWhere,
                    AllModuleRequestResponseModel.class
            );
if (!isRole008) {

    motorQuery.setParameter(
        "assignedCompanyGenIds", assignedCompanyGenIds
    );

    if (hasInsurerName) {
        motorQuery.setParameter("fullName", fullName.trim());
    }
}
    if (branchIdLong != null) {
        motorQuery.setParameter("branchId", branchIdLong);
    }

    if (isTypeFilter && !selectedValue.isEmpty()) {
        motorQuery.setParameter("filterValue", selectedValue);
    } else if (!isDepartmentFilter && !isTypeFilter
            && !selectedValue.isEmpty()) {
        motorQuery.setParameter("searchText", "%" + selectedValue + "%");
    }

    userSurveyorBasicDetailsListRespond.addAll(motorQuery.getResultList());
}

// CATTLE / NON-MOTOR QUERY
boolean fetchCattle = !isDepartmentFilter
        || !"MOTOR".equalsIgnoreCase(selectedValue);

if (fetchCattle) {

    TypedQuery<AllModuleRequestResponseModel> cattleQuery =
            entityManager.createQuery(
                    QueryConstants.CATTLE_QUERY + cattleWhere,
                    AllModuleRequestResponseModel.class
            );

  if (!isRole008) {

    cattleQuery.setParameter(
        "assignedCompanyGenIds", assignedCompanyGenIds
    );

    if (hasInsurerName) {
        cattleQuery.setParameter("fullName", fullName.trim());
    }
}

    if (branchIdLong != null) {
        cattleQuery.setParameter("branchId", branchIdLong);
    }

    if (isDepartmentFilter && !selectedValue.isEmpty()) {
        cattleQuery.setParameter("departmentType", departmentType);
    } else if (isTypeFilter && !selectedValue.isEmpty()) {
        cattleQuery.setParameter("filterValue", selectedValue);
    } else if (!isDepartmentFilter && !isTypeFilter
            && !selectedValue.isEmpty()) {
        cattleQuery.setParameter("searchText", "%" + selectedValue + "%");
    }

    userSurveyorBasicDetailsListRespond.addAll(cattleQuery.getResultList());
}

// Sort combined results by creation date, newest first
userSurveyorBasicDetailsListRespond.sort(
        Comparator.comparing(
                AllModuleRequestResponseModel::getCreatedDate,
                Comparator.nullsLast(Comparator.naturalOrder())
        ).reversed()
);

response.setMessage("Data found");
response.setData(userSurveyorBasicDetailsListRespond);
response.setHttpStatus(HttpStatus.OK);


			log.info("Respond : data founded successfully for All Dashboard Data By Search by userSurveyorLoginId: "
					+ userSurveyorLoginId + " And companyRegGenId: " + companyRegGenId + " and role Id: " + roleId
					+ " for text: " + searchText + " and branchId: " + branchId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding All Dashboard Data By Search by userSurveyorLoginId: "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	
	@Override
	public ResponseModel getInsurerCompanyMapping(String insurerAbbreviation) {

	    ResponseModel response = new ResponseModel();

	    try {
	        if (insurerAbbreviation == null
	                || insurerAbbreviation.trim().isEmpty()) {

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Insurer abbreviation is required");
	            return response;
	        }

	        List<InsurerCompanyMapping> mappingList =
	                insurerCompanyMappingRepo
	                        .findByInsurerAbbreviationIgnoreCase(
	                                insurerAbbreviation.trim());

	        response.setData(mappingList);
	        response.setHttpStatus(HttpStatus.OK);

	        if (mappingList.isEmpty()) {
	            response.setMessage("No company mapping found");
	        } else {
	            response.setMessage("Data found");
	        }

	    } catch (Exception e) {
	        log.error("Error fetching insurer company mapping", e);
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }

	    return response;
	}
	//abhi changes start


@Override
public ResponseModel getAllSurveyorCompanies() {

    ResponseModel response = new ResponseModel();

    try {

        String sql =
            "SELECT " +
            "cr.company_gen_id, " +
            "cr.full_name, " +

            // Dashboard record count
            "(SELECT COUNT(*) " +
            " FROM insuredb.user_surveyor_basic_details usb " +
            " WHERE usb.company_gen_id = cr.company_gen_id " +
            ") AS total_dashboard_records, " +

            // All distinct role IDs of registered company users
            "(SELECT STRING_AGG(DISTINCT TRIM(rv.role_value), ',' " +
            " ORDER BY TRIM(rv.role_value)) " +
            " FROM insuredb.registered r " +
            " CROSS JOIN LATERAL " +
            " UNNEST(STRING_TO_ARRAY(r.role_id, ',')) AS rv(role_value) " +
            " WHERE r.company_reg_gen_id = cr.company_gen_id " +
            " AND rv.role_value IS NOT NULL " +
            " AND TRIM(rv.role_value) <> '' " +
            ") AS role_ids " +

            "FROM insuredb.company_registered cr " +
            "WHERE cr.company_gen_id IS NOT NULL " +
            "AND TRIM(cr.company_gen_id) <> '' " +
            "ORDER BY cr.full_name";

        List<Object[]> rows =
            entityManager.createNativeQuery(sql).getResultList();

        List<Map<String, Object>> companies = new ArrayList<>();

        for (Object[] row : rows) {

            Map<String, Object> company = new HashMap<>();

            company.put("companyGenId", row[0]);
            company.put("companyName", row[1]);
            company.put("totalDashboardRecords", row[2]);

            List<String> roleIds =
                row[3] == null || row[3].toString().trim().isEmpty()
                    ? java.util.Collections.emptyList()
                    : java.util.Arrays.asList(
                        row[3].toString().split(",")
                    );

            company.put("roleId", roleIds);

            companies.add(company);
        }

        response.setData(companies);
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Surveyor companies fetched successfully");

    } catch (Exception e) {

        log.error("Error fetching all surveyor companies", e);
        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage("Error: " + e.getLocalizedMessage());
    }

    return response;
}


@Override
public ResponseModel getAdminTodayDashboardData(
        String userSurveyorLoginId,
        String companyRegGenId,
        List<String> roleId,
        List<String> dashboardRange,
        String branchId,
        String selectedCompanyGenId) {

    ResponseModel response = new ResponseModel();
    List<UserSurveyorBasicDetails> resultList = new ArrayList<>();

    try {
        // Admin role validation
        if (roleId == null || !roleId.contains("008") || roleId.contains("007")) {
            response.setHttpStatus(HttpStatus.FORBIDDEN);
            response.setMessage("Access denied. Admin role required.");
            return response;
        }

        // Pagination
        int offset = Integer.parseInt(dashboardRange.get(0));
        int limit = Integer.parseInt(dashboardRange.get(1));

        // Branch filter
        Long branchIdLong = null;

        if (branchId != null
                && !branchId.trim().isEmpty()
                && !"null".equalsIgnoreCase(branchId.trim())) {
            branchIdLong = Long.parseLong(branchId.trim());
        }

     // Admin default: All companies
        String effectiveCompanyGenId = null;

        // If admin selects a company, filter only that company
        if (selectedCompanyGenId != null
                && !selectedCompanyGenId.trim().isEmpty()
                && !"null".equalsIgnoreCase(selectedCompanyGenId.trim())) {

            effectiveCompanyGenId = selectedCompanyGenId.trim();
        }

        LocalDate today = LocalDate.now();

        // Fetch only today's cases using createdDate
        List<UserSurveyorBasicDetails> cases =
        		userSurveyorBasicDetailsRepo.findAdminTodayDashboardData(
        		        effectiveCompanyGenId,
        		        offset,
        		        limit,
        		        branchIdLong,
        		        today
        		);

        // Add status and link history
        for (UserSurveyorBasicDetails user : cases) {

            Status status = statusRepo.findByStatusId(user.getCurrentStatus());

            if (status != null) {
                user.setStatus(status.getDescription());
            }

            List<LinkGeneratedHistory> linkHistory =
                    linkGeneratedHistoryRepo
                    .findByInsuranceClaimIdAndCompanyGenId(
                            user.getInsuranceClaimId(),
                            user.getCompanyGenId()
                    );

            user.setLinkGeneratedHistory(linkHistory);

            resultList.add(user);
        }

        response.setData(resultList);
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Admin Today Dashboard Data Found");

    } catch (Exception e) {
        log.error("Error in getAdminTodayDashboardData", e);
        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage("Error: " + e.getLocalizedMessage());
    }

    return response;
}


}