package com.insuretech.survey.serviceImpl;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.AboutClaim;
import com.insuretech.survey.entity.AboutLoss;
import com.insuretech.survey.entity.AboutLossLor;
import com.insuretech.survey.entity.AboutPolicy;
import com.insuretech.survey.entity.AnnexureCoverPage;
import com.insuretech.survey.entity.CattleAdditionalDetails;
import com.insuretech.survey.entity.CattleAnnexureChecklist;
import com.insuretech.survey.entity.CattleAssessment;
import com.insuretech.survey.entity.CattleComments;
import com.insuretech.survey.entity.CattleConclusion;
import com.insuretech.survey.entity.CattleCoordinates;
import com.insuretech.survey.entity.CattleIntimationDetails;
import com.insuretech.survey.entity.CattleLivestockDetail;
import com.insuretech.survey.entity.CattleParametersTab;
import com.insuretech.survey.entity.CattleScheduleTab;
import com.insuretech.survey.entity.CommuncationMaster;
import com.insuretech.survey.entity.ConclusionMaster;
import com.insuretech.survey.entity.Efficiency;
import com.insuretech.survey.entity.FeatureMaster;
import com.insuretech.survey.entity.FinalDocumentSubmission;
import com.insuretech.survey.entity.MarineCommunication;
import com.insuretech.survey.entity.ReferenceNoCounter;
import com.insuretech.survey.entity.Registered;
import com.insuretech.survey.entity.Status;
import com.insuretech.survey.entity.UserFeatureOverride;
import com.insuretech.survey.entity.cattleAboutLossMaster;
import com.insuretech.survey.helper.FileSystem;
import com.insuretech.survey.helper.Utils;
import com.insuretech.survey.model.AboutClaimModel;
import com.insuretech.survey.model.AboutLossModel;
import com.insuretech.survey.model.AnnexureCoverPageModel;
import com.insuretech.survey.model.ApacheModel;
import com.insuretech.survey.model.CattleAboutLossModel;
import com.insuretech.survey.model.CattleAdditionalDetailModel;
import com.insuretech.survey.model.CattleAnnexureChecklistModel;
import com.insuretech.survey.model.CattleAssessmentModel;
import com.insuretech.survey.model.CattleCommentsModel;
import com.insuretech.survey.model.CattleConclusionRequestModel;
import com.insuretech.survey.model.CattleCoordinatesModel;
import com.insuretech.survey.model.CattleCoordinatesModel.Coordinates;
import com.insuretech.survey.model.CattleDashboardModel;
import com.insuretech.survey.model.CattleIncidentFullRequestModel;
import com.insuretech.survey.model.CattleIntimationDetailsModel;
import com.insuretech.survey.model.CattleLivestockDetailModel;
import com.insuretech.survey.model.CattleParametersTabModel;
import com.insuretech.survey.model.CattleScheduleTabModel;
import com.insuretech.survey.model.CommunicationMasterModel;
import com.insuretech.survey.model.MarineCommunicationModel;
import com.insuretech.survey.model.MetaDataModel;
import com.insuretech.survey.model.PolicyApiRequestModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.repo.AboutPolicyRepo;
import com.insuretech.survey.service.CattelService;
import com.insuretech.survey.model.ConclusionMasterModel;

import jakarta.transaction.Transactional;

@Service
public class CattleServiceImpl extends AbstractMasterRepository implements CattelService {

	Logger log = LoggerFactory.getLogger(CattleServiceImpl.class);

	@Autowired
	FileSystem fileSystem;

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveCattelIntimationDetails(CattleIntimationDetailsModel cattelIntimationDetailsModel) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		Efficiency efficiency = null;
		try {
			log.info("Request : Saving cattel intimation details by  CreatedBy: "
					+ cattelIntimationDetailsModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			CattleIntimationDetails cattleIntimationDetails = null;

			if (cattelIntimationDetailsModel.getMetaData().getCattleIntimationGenId() != null
					&& cattelIntimationDetailsModel.getMetaData().getCattleIntimationGenId() != 0L) {

				cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(cattelIntimationDetailsModel.getMetaData().getCattleIntimationGenId()).orElse(null);
				if (cattleIntimationDetails != null) {
					cattleIntimationDetails.setUpdatedBy(cattelIntimationDetailsModel.getMetaData().getUpdatedBy());
				} else {
					log.info("Response : No Data Found in db : cattel intimation details by  cattelIntimationGenId: "
							+ cattelIntimationDetailsModel.getMetaData().getCattleIntimationGenId() + "  Method Name"
							+ methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage(" No Data Found in db : cattel intimation details by  cattelIntimationGenId:"
							+ cattelIntimationDetailsModel.getMetaData().getCattleIntimationGenId());
					return response;

				}

			} else {
				cattleIntimationDetails = new CattleIntimationDetails();
				cattleIntimationDetails.setReferenceNo(generateRefrenceNo(cattelIntimationDetailsModel));
				cattleIntimationDetails.setCreatedBy(cattelIntimationDetailsModel.getMetaData().getCreatedBy());
				cattleIntimationDetails.setCurrentStatus(CommonConstants.BASIC_INITIAL_DETAILS);
				
				List<Efficiency> efficiencyList = efficiencyRepo
						.findByUserNameOrderByEfficiencyIdDesc(cattelIntimationDetailsModel.getMetaData().getCompanyGenId());

				if (efficiencyList != null && !efficiencyList.isEmpty()) {
					efficiency = efficiencyList.get(0);
					if (efficiency.getAssignedCredit() <= efficiency.getUsedCredit()) {
						log.info("NO credit left for CompanyGenId : " + cattelIntimationDetailsModel.getMetaData().getCompanyGenId(),
								"  Method Name" + methodName + " Class : " + this.getClass());
						response.setHttpStatus(HttpStatus.CONFLICT);
						response.setMessage(
								"NO credit left for CompanyGenId : " + cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
						return response;
					}
				} else {
					log.error(
							"NO credit details found by CompanyGenId : "
									+ cattelIntimationDetailsModel.getMetaData().getCompanyGenId(),
							"  Method Name" + methodName + " Class : " + this.getClass());
					response.setHttpStatus(HttpStatus.CONFLICT);
					response.setMessage("NO credit details found for CompanyGenId : "
							+ cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
					return response;
				}
				
				
			}

			BeanUtils.copyProperties(cattelIntimationDetailsModel, cattleIntimationDetails, "cattleIntimationGenId",
					"currentStatus");
			cattleIntimationDetails.setCompanyGenId(cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
			cattleIntimationDetails.setSource(cattelIntimationDetailsModel.getMetaData().getSource());
			cattleIntimationDetails.setFormVersion(cattelIntimationDetailsModel.getMetaData().getFormVersion());
//			cattleIntimationDetails.setCurrentStatus(CommonConstants.BASIC_INITIAL_DETAILS);
			cattleIntimationDetails.setAssignTo(cattelIntimationDetailsModel.getBackOfficerEmail());

			CattleIntimationDetails savedCattleIntimationDetails = cattleIntimationDetailsRepo
					.save(cattleIntimationDetails);

			cattelIntimationDetailsModel.getMetaData().setReferenceNo(savedCattleIntimationDetails.getReferenceNo());
			cattelIntimationDetailsModel.getMetaData()
					.setCattleIntimationGenId(savedCattleIntimationDetails.getCattleIntimationGenId());
			cattelIntimationDetailsModel.setAssignTo(savedCattleIntimationDetails.getAssignTo());
//			cattelIntimationDetailsModel.setCurrentStatus(savedCattleIntimationDetails.getCurrentStatus());

			// CattleComments
			if (cattelIntimationDetailsModel.getCattleCommentsModel() != null
					&& !cattelIntimationDetailsModel.getCattleCommentsModel().isEmpty()) {

				List<CattleCommentsModel> cattleCommentsModelList = new ArrayList<>();
				;

				for (CattleCommentsModel cattleCommentsModel : cattelIntimationDetailsModel.getCattleCommentsModel()) {

					CattleComments cattleComments = null;
					if (cattleCommentsModel.getCattleCommentsGenId() != null
							&& cattleCommentsModel.getCattleCommentsGenId() != 0L) {

						cattleComments = cattleCommentsRepo.findById(cattleCommentsModel.getCattleCommentsGenId())
								.orElse(null);

						if (cattleComments != null) {

							cattleComments.setComments(cattleCommentsModel.getComments());
							cattleComments
									.setCattleIntimationGenId(savedCattleIntimationDetails.getCattleIntimationGenId());
							cattleComments.setUpdatedBy(savedCattleIntimationDetails.getUpdatedBy());
							cattleComments.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

							CattleComments savedCattleComments = cattleCommentsRepo.save(cattleComments);

							cattleCommentsModel.setCattleCommentsGenId(savedCattleComments.getCattleCommentsGenId());
							cattleCommentsModelList.add(cattleCommentsModel);

						} else {
							log.info("Response : No Data Found in db : cattle Comments by cattleCommentsGenId: "
									+ cattleCommentsModel.getCattleCommentsGenId() + "  Method Name" + methodName
									+ " Class : " + this.getClass());
						}
					} else {

						cattleComments = new CattleComments();
						cattleComments.setComments(cattleCommentsModel.getComments());
						cattleComments
								.setCattleIntimationGenId(savedCattleIntimationDetails.getCattleIntimationGenId());
						cattleComments.setCreatedBy(savedCattleIntimationDetails.getCreatedBy());
						cattleComments.setCreatedByName(cattleCommentsModel.getCreatedByName());

						CattleComments savedCattleComments = cattleCommentsRepo.save(cattleComments);

						cattleCommentsModel.setCattleCommentsGenId(savedCattleComments.getCattleCommentsGenId());
						cattleCommentsModel.setCreatedDtm(savedCattleComments.getCreatedDtm());
						cattleCommentsModelList.add(cattleCommentsModel);

					}

				}

				cattelIntimationDetailsModel.setCattleCommentsModel(cattleCommentsModelList);
				log.info("Response : Data save Successfully : cattle Comments by CattleIntimationGenId: "
						+ savedCattleIntimationDetails.getCattleIntimationGenId() + "total comments : "
						+ cattelIntimationDetailsModel.getCattleCommentsModel().size() + "  Method Name" + methodName
						+ " Class : " + this.getClass());
			}
			
			if (efficiency != null) {
				if(efficiency.getPlan()!=null) {
					Set<String> features = planFeatureMappingRepo
					        .getPlanFeatures(efficiency.getPlan().getPricingGenId())
					        .stream()
					        .map(FeatureMaster::getFeatureCode)
					        .collect(Collectors.toSet());

							List<UserFeatureOverride> overrides =
									userFeatureOverrideRepo.findByCompanyGenId(cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
						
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
				Integer token =userPricingMasterRepo.findTokenByFeatureCodeAndCompanyGenId(CommonConstants.CATTLE_FEATURE, cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
			
				efficiency.setUsedCredit(efficiency.getUsedCredit() + (token!=null?token:1));
				efficiencyRepo.save(efficiency);
			}

			response.setData(cattelIntimationDetailsModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info("Respond : data save successfully for cattel intimation details by CreatedBy: "
					+ cattelIntimationDetailsModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel intimation details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	private String generateRefrenceNo(CattleIntimationDetailsModel cattelIntimationDetailsModel) {
		String methodName = "generateRefrenceNo";
		String refrenceNo = "";
		try {
			log.info("Generateting RefrenceNo by userSurveyorLoginId: "
					+ cattelIntimationDetailsModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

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
					.findByCreatedBy(cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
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
				referenceNoCounter.setUpdatedBy(cattelIntimationDetailsModel.getMetaData().getCompanyGenId());
				referenceNoCounterRepo.save(referenceNoCounter);

				log.info("ReferenceNoCounter updated successfully " + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				log.error("No data found in db by  RegCode : " + cattelIntimationDetailsModel.getMetaData().getRegCode()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
			}

		} catch (Exception e) {
			log.error("An error occurred while generate RefrenceNo by userSurveyorLoginId: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
		}
		return refrenceNo;
	}

	@Override
	public ResponseModel getCattelIntimationDetails(Long cattleIntimationGenId, String referenceNo) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding cattel intimation details by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			CattleIntimationDetailsModel cattelIntimationDetailsModel = new CattleIntimationDetailsModel();
			MetaDataModel metaDataModel = new MetaDataModel();
			CattleIntimationDetails cattleIntimationDetails = null;

			if (cattleIntimationGenId != null && cattleIntimationGenId != 0L) {

				cattleIntimationDetails = cattleIntimationDetailsRepo.findById(cattleIntimationGenId).orElse(null);
				if (cattleIntimationDetails != null) {
					log.info(
							"Respond : data fetched successfully for cattel intimation details by cattleIntimationGenId: "
									+ cattleIntimationGenId + "  Method Name" + methodName + " Class : "
									+ this.getClass());

					BeanUtils.copyProperties(cattleIntimationDetails, cattelIntimationDetailsModel);
					metaDataModel.setCattleIntimationGenId(cattleIntimationDetails.getCattleIntimationGenId());
					metaDataModel.setCompanyGenId(cattleIntimationDetails.getCompanyGenId());
					metaDataModel.setCreatedBy(cattleIntimationDetails.getCreatedBy());
					metaDataModel.setReferenceNo(cattleIntimationDetails.getReferenceNo());
					metaDataModel.setSource(cattleIntimationDetails.getSource());
					metaDataModel.setFormVersion(cattleIntimationDetails.getFormVersion());
					metaDataModel.setUpdatedBy(cattleIntimationDetails.getUpdatedBy());

					if (cattleIntimationDetails.getCurrentStatus() != null
							&& cattleIntimationDetails.getCurrentStatus() != 0) {
						Status status = statusRepo.findByStatusId(cattleIntimationDetails.getCurrentStatus());
						if (status != null) {
							cattelIntimationDetailsModel.setCurrentStatusDes(status.getDescription());
						}
					}

					cattelIntimationDetailsModel.setMetaData(metaDataModel);

				} else {
					log.info("Response : No Data Found in db : cattel intimation details by  cattleIntimationGenId: "
							+ cattleIntimationGenId + "  Method Name" + methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage(" No Data Found in db : cattel intimation details by  cattelIntimationGenId:"
							+ cattleIntimationGenId);

				}

			} else {

				cattleIntimationDetails = cattleIntimationDetailsRepo.findByReferenceNo(referenceNo);
				if (cattleIntimationDetails != null) {
					log.info("Respond : data fetched successfully for cattel intimation details by referenceNo: "
							+ referenceNo + "  Method Name" + methodName + " Class : " + this.getClass());

					BeanUtils.copyProperties(cattleIntimationDetails, cattelIntimationDetailsModel);
					metaDataModel.setCattleIntimationGenId(cattleIntimationDetails.getCattleIntimationGenId());
					metaDataModel.setCompanyGenId(cattleIntimationDetails.getCompanyGenId());
					metaDataModel.setCreatedBy(cattleIntimationDetails.getCreatedBy());
					metaDataModel.setReferenceNo(cattleIntimationDetails.getReferenceNo());
					metaDataModel.setSource(cattleIntimationDetails.getSource());
					metaDataModel.setFormVersion(cattleIntimationDetails.getFormVersion());
					metaDataModel.setUpdatedBy(cattleIntimationDetails.getUpdatedBy());

					Status status = statusRepo.findByStatusId(cattleIntimationDetails.getCurrentStatus());
					if (status != null) {
						cattelIntimationDetailsModel.setCurrentStatusDes(status.getDescription());
					}

					cattelIntimationDetailsModel.setMetaData(metaDataModel);

				} else {
					log.info("Response : No Data Found in db : cattel intimation details by  referenceNo: "
							+ referenceNo + "  Method Name" + methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage(
							" No Data Found in db : cattel intimation details by  referenceNo:" + referenceNo);

				}

			}

			if (cattleIntimationDetails != null) {
				// CattleComments
				List<CattleCommentsModel> CattleCommentsList = cattleCommentsRepo
						.findByCattleIntimationGenId(cattleIntimationGenId);

				cattelIntimationDetailsModel.setCattleCommentsModel(CattleCommentsList);

				// surveyor sugn uuid
				Registered register = registeredRepo.findByUserNameAndCompanyRegGenId(
						cattleIntimationDetails.getSurveyorEmail(), cattleIntimationDetails.getCompanyGenId());
				if (register != null && register.getSignUUID() != null && !register.getSignUUID().trim().equals("")) {

					cattelIntimationDetailsModel.setSurveyorSignUUID(register.getSignUUID());
				}

				response.setData(cattelIntimationDetailsModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel intimation details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel geCatteltDashboardData(String userSurveyorLoginId, String companyRegGenId, String roleId,
			int page, int size, List<String> nonMotorType) {
		String methodName = "geCatteltDashboardData";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Finding cattel dashboard data by  userSurveyorLoginId : " + userSurveyorLoginId
					+ ", companyRegGenId : " + companyRegGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);

			Page<?> result = null;
			
			Pageable pageable = PageRequest.of(page, size);

			boolean isMarine = nonMotorType != null
			        && nonMotorType.size() == 1
			        && "marine".equalsIgnoreCase(nonMotorType.get(0));

			if (isMarine) {

			    if (isAdmin) {
			        result = marineDashboardRepo.findMarineDashboard(companyRegGenId, pageable);
			    } else {
			        result = marineDashboardRepo.findMarineDashboardByAssignTo(
			                userSurveyorLoginId,
			                companyRegGenId,
			                pageable);
			    }

			} else {

			    if (isAdmin) {
			        result = cattleIntimationDetailsRepo.findCattleDashboard(
			                companyRegGenId,
			                nonMotorType,
			                pageable);
			    } else {
			        result = cattleIntimationDetailsRepo.findCattleDashboardByAssignTo(
			                userSurveyorLoginId,
			                companyRegGenId,
			                nonMotorType,
			                pageable);
			    }

			}
			if (result != null && !result.isEmpty()) {
				Map<String, Object> map = new HashMap<>();
				map.put("requests", result.getContent());
				map.put("totalRequests", result.getTotalElements());
				map.put("totalPages", result.getTotalPages());
				map.put("currentPage", result.getNumber());
				map.put("pageSize", result.getSize());

				response.setData(map);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");

			} else {
				log.info("Respond : No Data found -- cattel dashboard data by  userSurveyorLoginId : "
						+ userSurveyorLoginId + ", companyRegGenId : " + companyRegGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage(" No Data Found in db ");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while finding cattel dashboard data ,error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveIncidentDetails(CattleIncidentFullRequestModel request) {

		ResponseModel response = new ResponseModel();

		try {

			/* ===================== 1. BASIC VALIDATION ===================== */

			if (request == null || request.getMetaData() == null
					|| request.getMetaData().getCattleIntimationGenId() == null) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("CattleIntimationGenId is mandatory");
				return response;
			}

			Long cattleIntimationGenId = request.getMetaData().getCattleIntimationGenId();

			/*
			 * ===================== 2. FETCH INTIMATION (SOURCE OF TRUTH)
			 * =====================
			 */

			CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(cattleIntimationGenId)
					.orElseThrow(() -> new RuntimeException("Invalid cattleIntimationGenId"));

			/*
			 * ===================== 3. RESOLVE AUDIT USER (🔥 KEY FIX)
			 * =====================
			 */

			String auditUser = request.getMetaData().getUpdatedBy() != null ? request.getMetaData().getUpdatedBy()
					: request.getMetaData().getCreatedBy() != null ? request.getMetaData().getCreatedBy()
							: intimation.getCreatedBy();

			/* ===================== DATE FORMATTERS ===================== */

			DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'at' hh:mm a");

			/* ===================== 4. SAVE ADDITIONAL DETAILS ===================== */

			CattleAdditionalDetailModel additionalModel = request.getAdditionalDetails();

			if (additionalModel != null) {

				CattleAdditionalDetails additionalEntity = cattleAdditionalDetailsRepo
						.findByCattleIntimationGenId(cattleIntimationGenId);

				if (additionalEntity == null) {
					additionalEntity = new CattleAdditionalDetails();
					additionalEntity.setCreatedBy(auditUser);
					additionalEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

					CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
							.findById(request.getMetaData().getCattleIntimationGenId()).orElse(null);

					// cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED);
					// cattleIntimationDetailsRepo.save(cattleIntimationDetails);

					// Only update status if the current status is LOWER than "Incident Uploaded"
					if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED) {
						cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED);
						cattleIntimationDetailsRepo.save(cattleIntimationDetails);
						log.info("Status upgraded to INCIDENT_UPLOADED for ID: " + cattleIntimationGenId);
					} else {
						log.info("Status NOT changed. Current status (" + cattleIntimationDetails.getCurrentStatus()
								+ ") is higher/equal to INCIDENT_UPLOADED.");
					}

				} else {
					additionalEntity.setUpdatedBy(auditUser);
					additionalEntity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				}

				additionalEntity.setCattleIntimationGenId(intimation.getCattleIntimationGenId());

				additionalEntity.setFinanceBank(additionalModel.getFinanceBank());
				additionalEntity.setPolicyType(additionalModel.getPolicyType());
				additionalEntity.setSubjectMatter(additionalModel.getSubjectMatter());
				additionalEntity.setEndorsement(additionalModel.getEndorsement());
				additionalEntity.setTotalSumInsured(additionalModel.getTotalSumInsured());
				additionalEntity.setRelevantSumInsured(additionalModel.getRelevantSumInsured());

				if (additionalModel.getLossRevealedDate() != null) {
//					LocalDateTime ldt = LocalDateTime.parse(additionalModel.getLossRevealedDate(), dateTimeFormatter);
//					additionalEntity.setLossRevealedDate(Timestamp.valueOf(ldt));
					additionalEntity.setLossRevealedDate(additionalModel.getLossRevealedDate());
				}

				additionalEntity.setPersonAtLoss(additionalModel.getPersonAtLoss());
				additionalEntity.setWitnessAtLoss(additionalModel.getWitnessAtLoss());
				additionalEntity.setSurveyLocation(additionalModel.getSurveyLocation());
				additionalEntity.setRepresentativeAtSurvey(additionalModel.getRepresentativeAtSurvey());
				additionalEntity.setFirStatus(additionalModel.getFirStatus());
				additionalEntity.setOtherAuthority(additionalModel.getOtherAuthority());
				additionalEntity.setPurposeOfLivestock(additionalModel.getPurposeOfLivestock());
				additionalEntity.setNumberOfLivestock(additionalModel.getNumberOfLivestock());

				cattleAdditionalDetailsRepo.save(additionalEntity);
			}

			/* ===================== 5. SAVE LIVESTOCK DETAILS ===================== */

			CattleLivestockDetailModel livestockModel = request.getLivestockCattleDetail();

			if (livestockModel != null) {

				CattleLivestockDetail livestockEntity = cattleLivestockDetailRepo
						.findByCattleIntimationGenId(cattleIntimationGenId);

				if (livestockEntity == null) {
					livestockEntity = new CattleLivestockDetail();
					livestockEntity.setCreatedBy(auditUser);
					livestockEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

				} else {
					livestockEntity.setUpdatedBy(auditUser);
					livestockEntity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				}

				livestockEntity.setCattleIntimationGenId(cattleIntimationGenId);

				livestockEntity.setHealthCertificateDate(livestockModel.getHealthCertificateDate());
				livestockEntity.setHealthCertificateNo(livestockModel.getHealthCertificateNo());
				livestockEntity.setValueInHealthCertificate(livestockModel.getValueInHealthCertificate());
				livestockEntity.setTreatmentByDoctor(livestockModel.getTreatmentByDoctor());
				livestockEntity.setDiseaseStartOn(livestockModel.getDiseaseStartOn());
				livestockEntity.setTreatmentDetails(livestockModel.getTreatmentDetails());
				livestockEntity.setPostMortemHeldBy(livestockModel.getPostMortemHeldBy());
				livestockEntity.setDateTimeDeath(livestockModel.getDateTimeDeath());
				livestockEntity.setPostMortemHeld(livestockModel.getPostMortemHeld());
				livestockEntity.setIdentificationTagNo(livestockModel.getIdentificationTagNo());
				livestockEntity.setIdentificationTagIntact(livestockModel.getIdentificationTagIntact());
				livestockEntity.setBreed(livestockModel.getBreed());
				livestockEntity.setAge(livestockModel.getAge());
				livestockEntity.setColour(livestockModel.getColour());
				livestockEntity.setHorns(livestockModel.getHorns());
				livestockEntity.setMarks(livestockModel.getMarks());
				livestockEntity.setCondition(livestockModel.getCondition());
				livestockEntity.setMaltster(livestockModel.getMaltster());
				livestockEntity.setMilk2MonthBefore(livestockModel.getMilk2MonthBefore());
				livestockEntity.setMilkAtDeath(livestockModel.getMilkAtDeath());
				livestockEntity.setValuationByDoctor(livestockModel.getValuationByDoctor());
				livestockEntity.setMarketValueAtLoss(livestockModel.getMarketValueAtLoss());
				livestockEntity.setDisposalMethod(livestockModel.getDisposalMethod());
				livestockEntity.setCauseOfLossByDoctor(livestockModel.getCauseOfLossByDoctor());
				livestockEntity.setDoctorName(livestockModel.getDoctorName());
				livestockEntity.setPostMortemDoctorName(livestockModel.getPostMortemDoctorName());

				cattleLivestockDetailRepo.save(livestockEntity);
			}

			/* ===================== 6. AUTO-FILL METADATA FROM DB ===================== */

			MetaDataModel meta = request.getMetaData();
			meta.setReferenceNo(intimation.getReferenceNo());
			meta.setSource(intimation.getSource());
			meta.setFormVersion(intimation.getFormVersion());
			meta.setCompanyGenId(intimation.getCompanyGenId());
			meta.setCreatedBy(intimation.getCreatedBy());
			meta.setUpdatedBy(auditUser); // 🔥 FIXED

			/* ===================== 7. RESPONSE ===================== */

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Incident + Livestock details saved successfully");
			response.setData(request);

		} catch (Exception e) {

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error : " + e.getMessage());
			throw e;
		}

		return response;
	}

	@Override
	public ResponseModel getIncidentDetails(Long cattleIntimationGenId) {

		ResponseModel response = new ResponseModel();

		try {

			/* ===================== 1. BASIC VALIDATION ===================== */

			if (cattleIntimationGenId == null) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("cattleIntimationGenId is mandatory");
				return response;
			}

			/* ===================== 2. FETCH INTIMATION ===================== */

			CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(cattleIntimationGenId)
					.orElseThrow(() -> new RuntimeException("Invalid cattleIntimationGenId"));

			CattleIncidentFullRequestModel responseModel = new CattleIncidentFullRequestModel();

			/* ===================== 3. METADATA ===================== */

			MetaDataModel meta = new MetaDataModel();
			meta.setCattleIntimationGenId(cattleIntimationGenId);
			meta.setReferenceNo(intimation.getReferenceNo());
			meta.setSource(intimation.getSource());
			meta.setFormVersion(intimation.getFormVersion());
			meta.setCompanyGenId(intimation.getCompanyGenId());
			meta.setCreatedBy(intimation.getCreatedBy());
			meta.setUpdatedBy(intimation.getUpdatedBy());

			responseModel.setMetaData(meta);

			/* ===================== 4. ADDITIONAL DETAILS ===================== */

			CattleAdditionalDetails additionalEntity = cattleAdditionalDetailsRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (additionalEntity != null) {

				CattleAdditionalDetailModel additionalModel = new CattleAdditionalDetailModel();

				additionalModel.setFinanceBank(additionalEntity.getFinanceBank());
				additionalModel.setPolicyType(additionalEntity.getPolicyType());
				additionalModel.setSubjectMatter(additionalEntity.getSubjectMatter());
				additionalModel.setEndorsement(additionalEntity.getEndorsement());
				additionalModel.setTotalSumInsured(additionalEntity.getTotalSumInsured());
				additionalModel.setRelevantSumInsured(additionalEntity.getRelevantSumInsured());
				additionalModel.setLossRevealedDate(
						additionalEntity.getLossRevealedDate() != null ? additionalEntity.getLossRevealedDate() : null);
				additionalModel.setPersonAtLoss(additionalEntity.getPersonAtLoss());
				additionalModel.setWitnessAtLoss(additionalEntity.getWitnessAtLoss());
				additionalModel.setSurveyLocation(additionalEntity.getSurveyLocation());
				additionalModel.setRepresentativeAtSurvey(additionalEntity.getRepresentativeAtSurvey());
				additionalModel.setFirStatus(additionalEntity.getFirStatus());
				additionalModel.setOtherAuthority(additionalEntity.getOtherAuthority());
				additionalModel.setPurposeOfLivestock(additionalEntity.getPurposeOfLivestock());
				additionalModel.setNumberOfLivestock(additionalEntity.getNumberOfLivestock());

				responseModel.setAdditionalDetails(additionalModel);
			}

			/* ===================== 5. LIVESTOCK DETAILS ===================== */

			CattleLivestockDetail livestockEntity = cattleLivestockDetailRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (livestockEntity != null) {

				CattleLivestockDetailModel livestockModel = new CattleLivestockDetailModel();

				livestockModel.setHealthCertificateDate(livestockEntity.getHealthCertificateDate());
				livestockModel.setHealthCertificateNo(livestockEntity.getHealthCertificateNo());
				livestockModel.setValueInHealthCertificate(livestockEntity.getValueInHealthCertificate());
				livestockModel.setTreatmentByDoctor(livestockEntity.getTreatmentByDoctor());
				livestockModel.setDiseaseStartOn(livestockEntity.getDiseaseStartOn());
				livestockModel.setTreatmentDetails(livestockEntity.getTreatmentDetails());
				livestockModel.setPostMortemHeldBy(livestockEntity.getPostMortemHeldBy());
				livestockModel.setDateTimeDeath(livestockEntity.getDateTimeDeath());
				livestockModel.setPostMortemHeld(livestockEntity.getPostMortemHeld());
				livestockModel.setIdentificationTagNo(livestockEntity.getIdentificationTagNo());
				livestockModel.setIdentificationTagIntact(livestockEntity.getIdentificationTagIntact());
				livestockModel.setBreed(livestockEntity.getBreed());
				livestockModel.setAge(livestockEntity.getAge());
				livestockModel.setColour(livestockEntity.getColour());
				livestockModel.setHorns(livestockEntity.getHorns());
				livestockModel.setMarks(livestockEntity.getMarks());
				livestockModel.setCondition(livestockEntity.getCondition());
				livestockModel.setMaltster(livestockEntity.getMaltster());
				livestockModel.setMilk2MonthBefore(livestockEntity.getMilk2MonthBefore());
				livestockModel.setMilkAtDeath(livestockEntity.getMilkAtDeath());
				livestockModel.setValuationByDoctor(livestockEntity.getValuationByDoctor());
				livestockModel.setMarketValueAtLoss(livestockEntity.getMarketValueAtLoss());
				livestockModel.setDisposalMethod(livestockEntity.getDisposalMethod());
				livestockModel.setCauseOfLossByDoctor(livestockEntity.getCauseOfLossByDoctor());
				livestockModel.setDoctorName(livestockEntity.getDoctorName());
				livestockModel.setPostMortemDoctorName(livestockEntity.getPostMortemDoctorName());

				responseModel.setLivestockCattleDetail(livestockModel);
			}

			/* ===================== 6. RESPONSE ===================== */

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Incident details fetched successfully");
			response.setData(responseModel);

		} catch (Exception e) {

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error : " + e.getMessage());
			throw e;
		}

		return response;
	}

	@Autowired
	private AboutPolicyRepo aboutPolicyRepo;

	@Override

	public ResponseModel savePolicyDetails(PolicyApiRequestModel request) {
		String methodName = "savePolicyDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving Policy details for ID: " + request.getMetadata().getCattleIntimationGenId());

			// 1. Fetch existing record or create new
			AboutPolicy entity = aboutPolicyRepo
					.findByCattleIntimationGenId(request.getMetadata().getCattleIntimationGenId())
					.orElse(new AboutPolicy());

			PolicyApiRequestModel.PolicyData data = request.getData();

			// 2. Map Text Fields
			if (data != null) {
				if (data.getHeaderSection() != null) {
					BeanUtils.copyProperties(data.getHeaderSection(), entity);
				}
				if (data.getInsurancePolicyParticulars() != null) {
					BeanUtils.copyProperties(data.getInsurancePolicyParticulars(), entity);
				}
				if (data.getSubjectMatterDetails() != null) {
					BeanUtils.copyProperties(data.getSubjectMatterDetails(), entity);
				}
				if (data.getCoverageAndClauses() != null) {
					BeanUtils.copyProperties(data.getCoverageAndClauses(), entity);
				}
				if (data.getLocationOfProperty() != null) {
					BeanUtils.copyProperties(data.getLocationOfProperty(), entity);
				}

				// 3. Map Checkboxes

				// Insurance Particulars Checkboxes
				var ipCb = data.getInsurancePolicyParticularsCheckboxes();
				entity.setCheckInsurerName(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("A_insurerName")));
				entity.setCheckInsurerAddress(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("B_insurerAddress")));
				entity.setCheckInsuredName(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("C_insuredName")));
				entity.setCheckInsuredAddress(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("D_insuredAddress")));
				entity.setCheckTypeOfPolicy(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("E_typeOfPolicy")));
				entity.setCheckLocationInPolicy(
						ipCb != null && "tick".equalsIgnoreCase(ipCb.get("F_locationInPolicy")));
				entity.setCheckTypeOfPolicyG(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("G_typeOfPolicyG")));
				entity.setCheckAnyOtherPolicy(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("H_anyOtherPolicy")));

				// Subject Matter Checkboxes
				var smCb = data.getSubjectMatterCheckboxes();
				entity.setCheckAssetInProposal(
						smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1A_assetInProposal")));
				entity.setCheckIdentification(smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1B_identification")));
				entity.setCheckAdditionalDescription(
						smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1C_additionalDescription")));
				entity.setCheckTotalSumInsured(
						smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1D_totalSumInsured")));
				entity.setCheckRelevantSiAsset(
						smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1E_relevantSiAsset")));
				entity.setCheckUnderInsurance(smCb != null && "tick".equalsIgnoreCase(smCb.get("2_1F_underInsurance")));

				// Coverage Checkboxes
				var cCb = data.getCoverageCheckboxes();
				entity.setCheckPolicyCoverage(cCb != null && "tick".equalsIgnoreCase(cCb.get("2_2A_policyCoverage")));
				entity.setCheckExpressClause(cCb != null && "tick".equalsIgnoreCase(cCb.get("2_2B_expressClause")));
				entity.setCheckExcessClause(cCb != null && "tick".equalsIgnoreCase(cCb.get("2_2C_excessClause")));
			}

			// 4. Metadata & Audit Fields
			entity.setCattleIntimationGenId(request.getMetadata().getCattleIntimationGenId());
			entity.setFormVersion(request.getMetadata().getFormVersion());
			entity.setCompanyGenId(request.getMetadata().getCompanyGenId());
			entity.setTotalCheckboxes(request.getMetadata().getTotalCheckboxes());

			if (entity.getAboutPolicyGenId() == null) {
				entity.setCreatedBy(request.getMetadata().getCompanyGenId());
				entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

				CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(request.getMetadata().getCattleIntimationGenId()).orElse(null);

				// cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED);
				// cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				// CORRECT FIX
				if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED) {
					cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED);
					cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				}

			} else {
				entity.setUpdatedBy(request.getMetadata().getCompanyGenId());
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			}

			// 5. Final Save
			aboutPolicyRepo.save(entity);

			response.setData(request);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Policy details saved successfully");

		} catch (Exception e) {
			log.error("Error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error: " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getAboutPolicyDetails(Long cattleIntimationGenId) {
		ResponseModel response = new ResponseModel();
		try {
			AboutPolicy entity = aboutPolicyRepo.findByCattleIntimationGenId(cattleIntimationGenId).orElse(null);
			if (entity == null) {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;
			}

			PolicyApiRequestModel model = new PolicyApiRequestModel();
			PolicyApiRequestModel.PolicyData data = new PolicyApiRequestModel.PolicyData();

			// Mapping Data Sections
			data.setHeaderSection(new PolicyApiRequestModel.HeaderSection());
			BeanUtils.copyProperties(entity, data.getHeaderSection());

			data.setInsurancePolicyParticulars(new PolicyApiRequestModel.InsuranceParticulars());
			BeanUtils.copyProperties(entity, data.getInsurancePolicyParticulars());

			data.setSubjectMatterDetails(new PolicyApiRequestModel.SubjectMatter());
			BeanUtils.copyProperties(entity, data.getSubjectMatterDetails());

			data.setCoverageAndClauses(new PolicyApiRequestModel.CoverageClauses());
			BeanUtils.copyProperties(entity, data.getCoverageAndClauses());

			data.setLocationOfProperty(new PolicyApiRequestModel.LocationProperty());
			BeanUtils.copyProperties(entity, data.getLocationOfProperty());

			// Mapping Checkboxes
			Map<String, String> cb1 = new HashMap<>();
			cb1.put("A_insurerName", Boolean.TRUE.equals(entity.getCheckInsurerName()) ? "tick" : "");
			cb1.put("B_insurerAddress", Boolean.TRUE.equals(entity.getCheckInsurerAddress()) ? "tick" : "");
			cb1.put("C_insuredName", Boolean.TRUE.equals(entity.getCheckInsuredName()) ? "tick" : "");
			cb1.put("D_insuredAddress", Boolean.TRUE.equals(entity.getCheckInsuredAddress()) ? "tick" : "");
			cb1.put("E_typeOfPolicy", Boolean.TRUE.equals(entity.getCheckTypeOfPolicy()) ? "tick" : "");
			cb1.put("F_locationInPolicy", Boolean.TRUE.equals(entity.getCheckLocationInPolicy()) ? "tick" : "");
			cb1.put("G_typeOfPolicyG", Boolean.TRUE.equals(entity.getCheckTypeOfPolicyG()) ? "tick" : "");
			cb1.put("H_anyOtherPolicy", Boolean.TRUE.equals(entity.getCheckAnyOtherPolicy()) ? "tick" : "");
			data.setInsurancePolicyParticularsCheckboxes(cb1);

			Map<String, String> cb2 = new HashMap<>();
			cb2.put("2_1A_assetInProposal", Boolean.TRUE.equals(entity.getCheckAssetInProposal()) ? "tick" : "");
			cb2.put("2_1B_identification", Boolean.TRUE.equals(entity.getCheckIdentification()) ? "tick" : "");
			cb2.put("2_1C_additionalDescription",
					Boolean.TRUE.equals(entity.getCheckAdditionalDescription()) ? "tick" : "");
			cb2.put("2_1D_totalSumInsured", Boolean.TRUE.equals(entity.getCheckTotalSumInsured()) ? "tick" : "");
			cb2.put("2_1E_relevantSiAsset", Boolean.TRUE.equals(entity.getCheckRelevantSiAsset()) ? "tick" : "");
			cb2.put("2_1F_underInsurance", Boolean.TRUE.equals(entity.getCheckUnderInsurance()) ? "tick" : "");
			data.setSubjectMatterCheckboxes(cb2);

			Map<String, String> cb3 = new HashMap<>();
			cb3.put("2_2A_policyCoverage", Boolean.TRUE.equals(entity.getCheckPolicyCoverage()) ? "tick" : "");
			cb3.put("2_2B_expressClause", Boolean.TRUE.equals(entity.getCheckExpressClause()) ? "tick" : "");
			cb3.put("2_2C_excessClause", Boolean.TRUE.equals(entity.getCheckExcessClause()) ? "tick" : "");
			data.setCoverageCheckboxes(cb3);

			model.setData(data);

			// Metadata
			PolicyApiRequestModel.PolicyMetadata meta = new PolicyApiRequestModel.PolicyMetadata();
			BeanUtils.copyProperties(entity, meta);
			model.setMetadata(meta);

			response.setData(model);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Success");
		} catch (Exception e) {
			log.error("Error fetching policy: " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error: " + e.getMessage());
		}
		return response;
	}

//	@Override
//	public ResponseModel getAllAboutPolicyDetails() {
//	    String methodName = "getAllAboutPolicyDetails";
//	    ResponseModel response = new ResponseModel();
//	    try {
//	        log.info("Request : Fetching all policy records | Method: " + methodName);
//
//	        // 1. Fetch all records from the database
//	        List<AboutPolicy> entities = aboutPolicyRepo.findAll();
//
//	        if (entities == null || entities.isEmpty()) {
//	            response.setHttpStatus(HttpStatus.NO_CONTENT);
//	            response.setMessage("No policy records found in the database");
//	            return response;
//	        }
//
//	        List<PolicyApiRequestModel> modelList = new ArrayList<>();
//
//	        for (AboutPolicy entity : entities) {
//	            PolicyApiRequestModel model = new PolicyApiRequestModel();
//	            PolicyApiRequestModel.PolicyData data = new PolicyApiRequestModel.PolicyData();
//
//	            // --- Mapping Text Sections ---
//	            data.setHeaderSection(new PolicyApiRequestModel.HeaderSection());
//	            BeanUtils.copyProperties(entity, data.getHeaderSection());
//
//	            data.setInsurancePolicyParticulars(new PolicyApiRequestModel.InsuranceParticulars());
//	            BeanUtils.copyProperties(entity, data.getInsurancePolicyParticulars());
//
//	            data.setSubjectMatterDetails(new PolicyApiRequestModel.SubjectMatter());
//	            BeanUtils.copyProperties(entity, data.getSubjectMatterDetails());
//
//	            data.setCoverageAndClauses(new PolicyApiRequestModel.CoverageClauses());
//	            BeanUtils.copyProperties(entity, data.getCoverageAndClauses());
//
//	            data.setLocationOfProperty(new PolicyApiRequestModel.LocationProperty());
//	            BeanUtils.copyProperties(entity, data.getLocationOfProperty());
//
//	            // --- Mapping Checkboxes  ---
//	            // Insurance Particulars Checkboxes
//	            Map<String, String> ipCheckboxes = new HashMap<>();
//	            ipCheckboxes.put("A_insurerName", Boolean.TRUE.equals(entity.getCheckInsurerName()) ? "tick" : "");
//	            ipCheckboxes.put("B_insurerAddress", Boolean.TRUE.equals(entity.getCheckInsurerAddress()) ? "tick" : "");
//	            ipCheckboxes.put("C_insuredName", Boolean.TRUE.equals(entity.getCheckInsuredName()) ? "tick" : "");
//	            ipCheckboxes.put("D_insuredAddress", Boolean.TRUE.equals(entity.getCheckInsuredAddress()) ? "tick" : "");
//	            ipCheckboxes.put("E_typeOfPolicy", Boolean.TRUE.equals(entity.getCheckTypeOfPolicy()) ? "tick" : "");
//	            ipCheckboxes.put("F_locationInPolicy", Boolean.TRUE.equals(entity.getCheckLocationInPolicy()) ? "tick" : "");
//	            ipCheckboxes.put("G_typeOfPolicyG", Boolean.TRUE.equals(entity.getCheckTypeOfPolicyG()) ? "tick" : "");
//	            ipCheckboxes.put("H_anyOtherPolicy", Boolean.TRUE.equals(entity.getCheckAnyOtherPolicy()) ? "tick" : "");
//	            data.setInsurancePolicyParticularsCheckboxes(ipCheckboxes);
//
//	            //Subject Matter Checkboxes
//	            Map<String, String> smCheckboxes = new HashMap<>();
//	            smCheckboxes.put("2_1A_assetInProposal", Boolean.TRUE.equals(entity.getCheckAssetInProposal()) ? "tick" : "");
//	            smCheckboxes.put("2_1B_identification", Boolean.TRUE.equals(entity.getCheckIdentification()) ? "tick" : "");
//	            smCheckboxes.put("2_1C_additionalDescription", Boolean.TRUE.equals(entity.getCheckAdditionalDescription()) ? "tick" : "");
//	            smCheckboxes.put("2_1D_totalSumInsured", Boolean.TRUE.equals(entity.getCheckTotalSumInsured()) ? "tick" : "");
//	            smCheckboxes.put("2_1E_relevantSiAsset", Boolean.TRUE.equals(entity.getCheckRelevantSiAsset()) ? "tick" : "");
//	            smCheckboxes.put("2_1F_underInsurance", Boolean.TRUE.equals(entity.getCheckUnderInsurance()) ? "tick" : "");
//	            data.setSubjectMatterCheckboxes(smCheckboxes);
//
//	            //  Coverage Checkboxes
//	            Map<String, String> cCheckboxes = new HashMap<>();
//	            cCheckboxes.put("2_2A_policyCoverage", Boolean.TRUE.equals(entity.getCheckPolicyCoverage()) ? "tick" : "");
//	            cCheckboxes.put("2_2B_expressClause", Boolean.TRUE.equals(entity.getCheckExpressClause()) ? "tick" : "");
//	            cCheckboxes.put("2_2C_excessClause", Boolean.TRUE.equals(entity.getCheckExcessClause()) ? "tick" : "");
//	            data.setCoverageCheckboxes(cCheckboxes);
//
//	            model.setData(data);
//
//	            // --- Mapping Metadata ---
//	            PolicyApiRequestModel.PolicyMetadata meta = new PolicyApiRequestModel.PolicyMetadata();
//	            BeanUtils.copyProperties(entity, meta);
//	            model.setMetadata(meta);
//
//	            modelList.add(model);
//	        }
//
//	        response.setData(modelList);
//	        response.setHttpStatus(HttpStatus.OK);
//	        response.setMessage("Successfully fetched all policy records");
//
//	    } catch (Exception e) {
//	        log.error("Error in " + methodName + ": " + e.getMessage());
//	        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
//	        response.setMessage("Error: " + e.getLocalizedMessage());
//	    }
//	    return response;
//	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveCattleConclusionDetails(CattleConclusionRequestModel request) {

		String methodName = "saveCattleConclusionDetails";
		ResponseModel response = new ResponseModel();

		try {
			// BASIC VALIDATION
			if (request == null || request.getMetaData() == null
					|| request.getMetaData().getCattleIntimationGenId() == null) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("CattleIntimationGenId is mandatory");
				return response;
			}

			Long intimationGenId = request.getMetaData().getCattleIntimationGenId();

			// INTIMATION EXIST OR NOT
			boolean intimationExists = cattleIntimationRepo.existsById(intimationGenId);

			if (!intimationExists) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid cattleIntimationGenId");
				return response;
			}

			// CHECK CONCLUSION EXISTS
			Optional<CattleConclusion> optionalEntity = cattleConclusionRepo
					.findByCattleIntimationGenId(intimationGenId);

			CattleConclusion entity;

			if (optionalEntity.isPresent()) {
				// UPDATE
				entity = optionalEntity.get();
				entity.setUpdatedBy(request.getMetaData().getCreatedBy());
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				// INSERT
				entity = new CattleConclusion();
				entity.setCattleIntimationGenId(intimationGenId);
				entity.setCreatedBy(request.getMetaData().getCreatedBy());
				entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

				CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(request.getMetaData().getCattleIntimationGenId()).orElse(null);

				cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);
				cattleIntimationDetailsRepo.save(cattleIntimationDetails);
//				if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {
//					cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);
//					cattleIntimationDetailsRepo.save(cattleIntimationDetails);
//				}

			}

			// MAP DATA
			if (request.getData() != null) {

				entity.setObservationsAndNotes(request.getData().getObservationsAndNotes());
				entity.setProximateCauseOfLoss(request.getData().getProximateCauseOfLoss());
				entity.setConcludingRemarks(request.getData().getConcludingRemarks());

				if (request.getData().getDisclaimers() != null) {
					entity.setBoldDisclaimer(request.getData().getDisclaimers().getBoldDisclaimer());
					entity.setDisclosureText(request.getData().getDisclaimers().getDisclosureText());
					entity.setThankYouText(request.getData().getDisclaimers().getThankYouText());
				}

				if (request.getData().getSignatureSection() != null) {
					entity.setSignatureName(request.getData().getSignatureSection().getSignatureName());
					entity.setSignatureSla(request.getData().getSignatureSection().getSignatureSla());
					entity.setSignatureCompany(request.getData().getSignatureSection().getSignatureCompany());
					entity.setEnclosures(request.getData().getSignatureSection().getEnclosures());
				}

				if (request.getData().getAccountDetails() != null) {
					entity.setLegalName(request.getData().getAccountDetails().getLegalName());
					entity.setBankName(request.getData().getAccountDetails().getBankName());
					entity.setAadhaar(request.getData().getAccountDetails().getAadhaar());
					entity.setAccountNumber(request.getData().getAccountDetails().getAccountNumber());
					entity.setPan(request.getData().getAccountDetails().getPan());
					entity.setIfsc(request.getData().getAccountDetails().getIfsc());
				}
			}

			// 5SAVE
			cattleConclusionRepo.save(entity);

			// RESPONSE SAME AS REQUEST FORMAT
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle conclusion saved successfully");
			response.setData(request);

		} catch (Exception e) {

			log.error("Error in {} : {}", methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error while saving cattle conclusion");
		}

		return response;
	}

	@Override
	public ResponseModel getCattleConclusionDetails(Long cattleIntimationGenId) {

		String methodName = "getCattleConclusionDetails";
		ResponseModel response = new ResponseModel();

		try {
			if (cattleIntimationGenId == null) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("CattleIntimationGenId is mandatory");
				return response;
			}

			Optional<CattleConclusion> optionalEntity = cattleConclusionRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (optionalEntity.isEmpty()) {
				response.setHttpStatus(HttpStatus.NOT_FOUND);
				response.setMessage("Cattle conclusion not found");
				return response;
			}

			CattleConclusion entity = optionalEntity.get();

			// 🔁 Build SAME RESPONSE STRUCTURE
			CattleConclusionRequestModel result = new CattleConclusionRequestModel();

			// ===== META DATA =====
			CattleConclusionRequestModel.ConclusionMetadata metaData = new CattleConclusionRequestModel.ConclusionMetadata();

			metaData.setCattleIntimationGenId(entity.getCattleIntimationGenId());
			metaData.setCreatedBy(entity.getCreatedBy());

			result.setMetaData(metaData);

			// ===== DATA =====
			CattleConclusionRequestModel.ConclusionData data = new CattleConclusionRequestModel.ConclusionData();

			data.setObservationsAndNotes(entity.getObservationsAndNotes());
			data.setProximateCauseOfLoss(entity.getProximateCauseOfLoss());
			data.setConcludingRemarks(entity.getConcludingRemarks());

			// Disclaimers
			CattleConclusionRequestModel.Disclaimers disclaimers = new CattleConclusionRequestModel.Disclaimers();

			disclaimers.setBoldDisclaimer(entity.getBoldDisclaimer());
			disclaimers.setDisclosureText(entity.getDisclosureText());
			disclaimers.setThankYouText(entity.getThankYouText());
			data.setDisclaimers(disclaimers);

			// Signature Section
			CattleConclusionRequestModel.SignatureSection signature = new CattleConclusionRequestModel.SignatureSection();

			signature.setSignatureName(entity.getSignatureName());
			signature.setSignatureSla(entity.getSignatureSla());
			signature.setSignatureCompany(entity.getSignatureCompany());
			signature.setEnclosures(entity.getEnclosures());
			data.setSignatureSection(signature);

			// Account Details
			CattleConclusionRequestModel.AccountDetails account = new CattleConclusionRequestModel.AccountDetails();

			account.setLegalName(entity.getLegalName());
			account.setBankName(entity.getBankName());
			account.setAadhaar(entity.getAadhaar());
			account.setAccountNumber(entity.getAccountNumber());
			account.setPan(entity.getPan());
			account.setIfsc(entity.getIfsc());
			data.setAccountDetails(account);

			result.setData(data);

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle conclusion fetched successfully");
			response.setData(result);

		} catch (Exception e) {
			log.error("Error in {} : {}", methodName, e.getMessage(), e);
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error while fetching cattle conclusion");
		}

		return response;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveCattleAssessment(CattleAssessmentModel request) {

		String methodName = "saveCattleAssessment";
		ResponseModel response = new ResponseModel();

		try {
			// 1️⃣ BASIC VALIDATION
			if (request == null || request.getMetaData() == null
					|| request.getMetaData().getCattleIntimationGenId() == 0) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("CattleIntimationGenId is mandatory");
				return response;
			}

			Long intimationGenId = request.getMetaData().getCattleIntimationGenId();

			// 2️⃣ CHECK INTIMATION EXISTS
			if (!cattleIntimationRepo.existsById(intimationGenId)) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid cattleIntimationGenId");
				return response;
			}

			// 3️⃣ CHECK ASSESSMENT EXISTS
			Optional<CattleAssessment> optionalEntity = cattleAssessmentRepo
					.findByCattleIntimationGenId(intimationGenId);

			CattleAssessment entity;

			if (optionalEntity.isPresent()) {
				// UPDATE
				entity = optionalEntity.get();
				entity.setUpdatedBy(String.valueOf(request.getMetaData().getCompanyGenId()));
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				// INSERT
				entity = new CattleAssessment();
				entity.setCattleIntimationGenId(intimationGenId);
				entity.setCreatedBy(String.valueOf(request.getMetaData().getCompanyGenId()));
				entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

				CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(request.getMetaData().getCattleIntimationGenId()).orElse(null);

				// cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
				// cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				// CORRECT FIX
				if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED) {
					cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
					cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				}
			}

			// 4️⃣ MAP HEALTH CERTIFICATE
			if (request.getHealthCertificate() != null) {
				entity.setDate(request.getHealthCertificate().getDate());
				entity.setNumber(request.getHealthCertificate().getNumber());
				entity.setValue(request.getHealthCertificate().getValue());
			}

			// 5️⃣ MAP TREATMENT HISTORY
			if (request.getTreatmentHistory() != null) {
				entity.setDoctorName(request.getTreatmentHistory().getDoctorName());
				entity.setDiseaseStartDate(request.getTreatmentHistory().getDiseaseStartDate());
				entity.setTreatmentDetails(request.getTreatmentHistory().getTreatmentDetails());
			}

			// 6️⃣ MAP POSTMORTEM DETAILS
			if (request.getPostmortemDetails() != null) {
				entity.setPostmortemBy(request.getPostmortemDetails().getPostmortemBy());
				entity.setDeathDateTime(request.getPostmortemDetails().getDeathDateTime());
				entity.setPostmortemDateTime(request.getPostmortemDetails().getPostmortemDateTime());
			}

			// 7️⃣ MAP ANIMAL DETAILS
			if (request.getAnimalDetails() != null) {
				entity.setTagNo(request.getAnimalDetails().getTagNo());
				entity.setTagIntact(request.getAnimalDetails().getTagIntact());
				entity.setBreed(request.getAnimalDetails().getBreed());
				entity.setMilkStatus(request.getAnimalDetails().getMilkStatus());
				entity.setAge(request.getAnimalDetails().getAge());
				entity.setColour(request.getAnimalDetails().getColour());
				entity.setHorns(request.getAnimalDetails().getHorns());
				entity.setCalving(request.getAnimalDetails().getCalving());
				entity.setMarks(request.getAnimalDetails().getMarks());
				entity.setPregnancy(request.getAnimalDetails().getPregnancy());
				entity.setCondition(request.getAnimalDetails().getCondition());
				entity.setOthers(request.getAnimalDetails().getOthers());
			}

			// 8️⃣ MAP CAUSE OF DEATH
			if (request.getCauseOfDeath() != null) {
				entity.setDescription(request.getCauseOfDeath().getDescription());
			}

			// 9️⃣ MAP VALUATION
			if (request.getValuation() != null) {
				entity.setValuationAtDeath(request.getValuation().getValuationAtDeath());
				entity.setMarketValue(request.getValuation().getMarketValue());
			}

			// 🔟 MAP ASSESSMENT
			if (request.getAssessment() != null) {
				entity.setValueAtCommencement(request.getAssessment().getValueAtCommencement());
				entity.setValueAtCommencementNotes(request.getAssessment().getValueAtCommencementNotes());
				entity.setMarketValueAtDeath(request.getAssessment().getMarketValueAtDeath());
				entity.setMarketValueNotes(request.getAssessment().getMarketValueNotes());
				entity.setGrossLoss(request.getAssessment().getGrossLoss());
				entity.setGrossLossNotes(request.getAssessment().getGrossLossNotes());
				entity.setDeductionPTD(request.getAssessment().getDeductionPTD());
				entity.setDeductionPTDNotes(request.getAssessment().getDeductionPTDNotes());
				entity.setLessExcess(request.getAssessment().getLessExcess());
				entity.setLessExcessNotes(request.getAssessment().getLessExcessNotes());
				entity.setNetLoss(request.getAssessment().getNetLoss());
				entity.setNetLossNotes(request.getAssessment().getNetLossNotes());
			}

			// 1️⃣1️⃣ MAP COMMENTS
			if (request.getComments() != null) {
				entity.setAssessmentComment(request.getComments().getAssessmentComment());
			}

			// 1️⃣2️⃣ COMPANY ID
			entity.setCompanyGenId(request.getMetaData().getCompanyGenId());

			// 1️⃣3️⃣ SAVE
			cattleAssessmentRepo.save(entity);

			CattleIntimationDetails intimationDetails = cattleIntimationDetailsRepo
					.findById(intimationGenId).orElse(null);
			if (intimationDetails != null) {
				Integer currentStatus = intimationDetails.getCurrentStatus();
				if (currentStatus == null
						|| (currentStatus < CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED
								&& !CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED.equals(currentStatus))) {
					intimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
					cattleIntimationDetailsRepo.save(intimationDetails);
				}
			}

			// 1️⃣4️⃣ RESPONSE
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle assessment saved successfully");
			response.setData(request);

		} catch (Exception e) {

			log.error("Error in {} : {}", methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error while saving cattle assessment");
		}

		return response;
	}

	@Override
	public ResponseModel getCattleAssessment(Long cattleIntimationGenId) {

		ResponseModel response = new ResponseModel();

		CattleAssessment entity = cattleAssessmentRepo.findByCattleIntimationGenId(cattleIntimationGenId).orElse(null);

		if (entity == null) {
			response.setHttpStatus(HttpStatus.NO_CONTENT);
			response.setMessage("No assessment found");
			return response;
		}

		// 🔁 ENTITY → MODEL (REVERSE MAPPING)
		CattleAssessmentModel model = new CattleAssessmentModel();

		// 1️⃣ Health Certificate
		CattleAssessmentModel.HealthCertificate hc = model.new HealthCertificate();
		hc.setDate(entity.getDate());
		hc.setNumber(entity.getNumber());
		hc.setValue(entity.getValue());
		model.setHealthCertificate(hc);

		// 2️⃣ Treatment History
		CattleAssessmentModel.TreatmentHistory th = model.new TreatmentHistory();
		th.setDoctorName(entity.getDoctorName());
		th.setDiseaseStartDate(entity.getDiseaseStartDate());
		th.setTreatmentDetails(entity.getTreatmentDetails());
		model.setTreatmentHistory(th);

		// 3️⃣ Postmortem
		CattleAssessmentModel.PostmortemDetails pm = model.new PostmortemDetails();
		pm.setPostmortemBy(entity.getPostmortemBy());
		pm.setDeathDateTime(entity.getDeathDateTime());
		pm.setPostmortemDateTime(entity.getPostmortemDateTime());
		model.setPostmortemDetails(pm);

		// 4️⃣ Animal Details
		CattleAssessmentModel.AnimalDetails ad = model.new AnimalDetails();
		ad.setTagNo(entity.getTagNo());
		ad.setTagIntact(entity.getTagIntact());
		ad.setBreed(entity.getBreed());
		ad.setMilkStatus(entity.getMilkStatus());
		ad.setAge(entity.getAge());
		ad.setColour(entity.getColour());
		ad.setHorns(entity.getHorns());
		ad.setCalving(entity.getCalving());
		ad.setMarks(entity.getMarks());
		ad.setPregnancy(entity.getPregnancy());
		ad.setCondition(entity.getCondition());
		ad.setOthers(entity.getOthers());
		model.setAnimalDetails(ad);

		// 5️⃣ Cause of Death
		CattleAssessmentModel.CauseOfDeath cod = model.new CauseOfDeath();
		cod.setDescription(entity.getDescription());
		model.setCauseOfDeath(cod);

		// 6️⃣ Valuation
		CattleAssessmentModel.Valuation val = model.new Valuation();
		val.setValuationAtDeath(entity.getValuationAtDeath());
		val.setMarketValue(entity.getMarketValue());
		model.setValuation(val);

		// 7️⃣ Assessment
		CattleAssessmentModel.Assessment ass = model.new Assessment();
		ass.setValueAtCommencement(entity.getValueAtCommencement());
		ass.setValueAtCommencementNotes(entity.getValueAtCommencementNotes());
		ass.setMarketValueAtDeath(entity.getMarketValueAtDeath());
		ass.setMarketValueNotes(entity.getMarketValueNotes());
		ass.setGrossLoss(entity.getGrossLoss());
		ass.setGrossLossNotes(entity.getGrossLossNotes());
		ass.setDeductionPTD(entity.getDeductionPTD());
		ass.setDeductionPTDNotes(entity.getDeductionPTDNotes());
		ass.setLessExcess(entity.getLessExcess());
		ass.setLessExcessNotes(entity.getLessExcessNotes());
		ass.setNetLoss(entity.getNetLoss());
		ass.setNetLossNotes(entity.getNetLossNotes());
		model.setAssessment(ass);

		// 8️⃣ Comments
		CattleAssessmentModel.Comments cm = model.new Comments();
		cm.setAssessmentComment(entity.getAssessmentComment());
		model.setComments(cm);

		// 9️⃣ ✅ MetaData (JO TUM CHAHTE HO)
		CattleAssessmentModel.MetaData md = model.new MetaData();
		md.setCompanyGenId(entity.getCompanyGenId());
		md.setCattleIntimationGenId(entity.getCattleIntimationGenId());
		model.setMetaData(md);

		response.setHttpStatus(HttpStatus.OK);
		response.setMessage("Assessment fetched successfully");
		response.setData(model);

		return response;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveAboutLoss(AboutLossModel request) {
		ResponseModel response = new ResponseModel();
		try {
			Long cattleId = request.getMetaData().getCattleIntimationGenId();

			// 1. Save/Update Main Loss Table
			AboutLoss lossEntity = aboutLossRepo.findByCattleIntimationGenId(cattleId).orElse(new AboutLoss());

			lossEntity.setCattleIntimationGenId(cattleId);
			lossEntity.setReportId(request.getReportId());
			lossEntity.setReportType(request.getReportType());
			lossEntity.setPageSection(request.getPageSection());
			lossEntity.setInitialInformationHTML(request.getData().getInitialInformationHTML());
			lossEntity.setAssetDescriptionHTML(request.getData().getAssetDescriptionHTML());
			lossEntity.setFormVersion(request.getMetaData().getFormVersion());
			lossEntity.setCompanyGenId(request.getMetaData().getCompanyGenId());

			if (lossEntity.getAboutLossGenId() != null) {
				lossEntity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(request.getMetaData().getCattleIntimationGenId()).orElse(null);

				// cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_LOSS_UPLOADED);
				// cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				// ✅ NEW FIXED CODE
				if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ABOUT_LOSS_UPLOADED) {
					cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_LOSS_UPLOADED);
					cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				}
			}

			aboutLossRepo.save(lossEntity);

			aboutLossLorRepo.deleteByCattleIntimationGenId(cattleId);

			if (request.getData().getLorRequirements() != null) {
				for (AboutLossModel.LorRequirementModel lorModel : request.getData().getLorRequirements()) {
					AboutLossLor lorEntity = new AboutLossLor();
					lorEntity.setCattleIntimationGenId(cattleId);

					lorEntity.setSerialNumberLeft(lorModel.getSerialNumberLeft());
					lorEntity.setRequirementLeftHTML(lorModel.getRequirementLeftHTML());
					lorEntity.setSerialNumberRight(lorModel.getSerialNumberRight());
					lorEntity.setRequirementRightHTML(lorModel.getRequirementRightHTML());
					aboutLossLorRepo.save(lorEntity);
				}
			}

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Loss details saved successfully");
			response.setData(request);
		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error: " + e.getMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getAboutLossDetails(Long cattleIntimationGenId) {
		String methodName = "getAboutLossDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Fetching Loss details for ID: " + cattleIntimationGenId);

			// Fetch from Main Table
			AboutLoss lossEntity = aboutLossRepo.findByCattleIntimationGenId(cattleIntimationGenId).orElse(null);

			if (lossEntity == null) {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No loss data found for this ID");
				return response;
			}

			// Fetch from LOR Table
			List<AboutLossLor> lorEntities = aboutLossLorRepo.findByCattleIntimationGenId(cattleIntimationGenId);

			// Reconstruct the Model
			AboutLossModel model = new AboutLossModel();
			model.setReportId(lossEntity.getReportId());
			model.setReportType(lossEntity.getReportType());
			model.setPageSection(lossEntity.getPageSection());

			// Map LossData
			AboutLossModel.LossData data = new AboutLossModel.LossData();
			data.setInitialInformationHTML(lossEntity.getInitialInformationHTML());
			data.setAssetDescriptionHTML(lossEntity.getAssetDescriptionHTML());

			// Map LOR Requirements List with Autogenerated Sequence ID
			List<AboutLossModel.LorRequirementModel> lorList = new ArrayList<>();
			int sequenceId = 1;

			if (lorEntities != null) {
				for (AboutLossLor lorEntity : lorEntities) {
					AboutLossModel.LorRequirementModel lorModel = new AboutLossModel.LorRequirementModel();

					lorModel.setId(sequenceId++);

					lorModel.setSerialNumberLeft(lorEntity.getSerialNumberLeft());
					lorModel.setRequirementLeftHTML(lorEntity.getRequirementLeftHTML());
					lorModel.setSerialNumberRight(lorEntity.getSerialNumberRight());
					lorModel.setRequirementRightHTML(lorEntity.getRequirementRightHTML());
					lorList.add(lorModel);
				}
			}
			data.setLorRequirements(lorList);
			model.setData(data);

			// Map Metadata
			AboutLossModel.LossMetadata metadata = new AboutLossModel.LossMetadata();
			metadata.setFormVersion(lossEntity.getFormVersion());
			metadata.setCompanyGenId(lossEntity.getCompanyGenId());
			metadata.setCattleIntimationGenId(lossEntity.getCattleIntimationGenId());
			model.setMetaData(metadata);

			response.setData(model);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");

		} catch (Exception e) {
			log.error("Error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error: " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel saveAnnexureCoverPage(AnnexureCoverPageModel request) {
		ResponseModel response = new ResponseModel();
		try {

			Long cattleId = request.getMetaData().getCattleIntimationGenId();
			AnnexureCoverPage entity = annexureCoverPageRepo.findByCattleIntimationGenId(cattleId)
					.orElse(new AnnexureCoverPage());

			// Set Primary Identifiers and Metadata
			entity.setCattleIntimationGenId(cattleId);
			entity.setReportId(request.getReportId());
			entity.setCreatedBy(request.getMetaData().getCompanyGenId());
			entity.setFormVersion(request.getMetaData().getFormVersion());

			AnnexureCoverPageModel.CoverPageData d = request.getCoverPageData();

			// 1. Mapping Header Section
			entity.setConsiderationText(d.getHeader().getConsiderationText());
			entity.setHeaderCompanyName(d.getHeader().getCompanyName());
			entity.setHeaderCompanyAddress(d.getHeader().getCompanyAddress());
			entity.setBrokerName(d.getHeader().getBrokerName());

			// 2. Mapping Claim Details
			entity.setClaimNumber(d.getClaimDetails().getClaimNumber());
			entity.setPolicyNumber(d.getClaimDetails().getPolicyNumber());
			entity.setPeriodFrom(d.getClaimDetails().getPeriodFrom());
			entity.setPeriodTo(d.getClaimDetails().getPeriodTo());
			entity.setDateOfLoss(d.getClaimDetails().getDateOfLoss());
			entity.setTimeOfLoss(d.getClaimDetails().getTimeOfLoss());
			entity.setAssetDetail(d.getClaimDetails().getAssetDetail());

			// 3. Mapping Insured Information
			entity.setInsuredName(d.getInsuredInformation().getName());
			entity.setInsuredAddress(d.getInsuredInformation().getAddress());
			entity.setInsuredEmail(d.getInsuredInformation().getEmail());
			entity.setInsuredContact(d.getInsuredInformation().getContact());

			// 4. Mapping Personal Details
			entity.setLegalName(d.getPersonalDetails().getLegalName());
			entity.setAadhar(d.getPersonalDetails().getAadhar());
			entity.setPan(d.getPersonalDetails().getPan());

			// 5. Mapping Bank Details
			entity.setBankName(d.getBankDetails().getBankName());
			entity.setAccountNumber(d.getBankDetails().getAccountNumber());
			entity.setIfsc(d.getBankDetails().getIfsc());

			// 6. Mapping Report & Copyright Details
			entity.setReportTitle(d.getReportDetails().getTitle());
			entity.setReportYear(d.getReportDetails().getYear());
			entity.setCopyrightYear(d.getCopyright().getYear());
			entity.setCopyrightOwner(d.getCopyright().getOwner());

			// 7. Task Company & Mobile Number Logic (Save first two only)
			entity.setTaskCompanyName(d.getTaskCompanyInfo().getCompanyName());
			entity.setTaskType(d.getTaskCompanyInfo().getType());
			entity.setIrdaRegistration(d.getTaskCompanyInfo().getIrdaRegistration());
			entity.setIrdaValidTill(d.getTaskCompanyInfo().getIrdaValidTill());
			entity.setOfficeAddress(d.getTaskCompanyInfo().getOfficeAddress());

			List<String> mobiles = d.getTaskCompanyInfo().getMobileNumbers();
			if (mobiles != null && !mobiles.isEmpty()) {
				entity.setMobileNo1(mobiles.get(0));
				if (mobiles.size() > 1) {
					entity.setMobileNo2(mobiles.get(1));
				}
			}

			// 8. Mapping Theme Section
			entity.setCurrentTheme(d.getTheme().getCurrentTheme());
			entity.setSelectedPattern(d.getTheme().getSelectedPattern());
			entity.setPrintFriendlyMode(d.getTheme().isPrintFriendlyMode());

			// Final Save
			annexureCoverPageRepo.save(entity);

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cover page data saved successfully");
			response.setData(request);

		} catch (Exception e) {
			log.error("Error in saveAnnexureCoverPage: " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error: " + e.getMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getAnnexureCoverPage(Long cattleIntimationGenId) {
		String methodName = "getAnnexureCoverPage";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Fetching Annexure Cover Page for ID: " + cattleIntimationGenId);

			// Fetch from Database
			AnnexureCoverPage entity = annexureCoverPageRepo.findByCattleIntimationGenId(cattleIntimationGenId)
					.orElse(null);

			if (entity == null) {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No record found");
				return response;
			}

			// Reconstruct the Nested DTO
			AnnexureCoverPageModel model = new AnnexureCoverPageModel();
			model.setReportId(entity.getReportId());

			// Metadata Reconstruction
			AnnexureCoverPageModel.Metadata metadata = new AnnexureCoverPageModel.Metadata();
			metadata.setCattleIntimationGenId(entity.getCattleIntimationGenId());
			metadata.setFormVersion(entity.getFormVersion());
			metadata.setCompanyGenId(entity.getCreatedBy());
			model.setMetaData(metadata);

			AnnexureCoverPageModel.CoverPageData data = new AnnexureCoverPageModel.CoverPageData();

			// Header Section
			AnnexureCoverPageModel.Header header = new AnnexureCoverPageModel.Header();
			header.setConsiderationText(entity.getConsiderationText());
			header.setCompanyName(entity.getHeaderCompanyName());
			header.setCompanyAddress(entity.getHeaderCompanyAddress());
			header.setBrokerName(entity.getBrokerName());
			data.setHeader(header);

			// Claim Details Section
			AnnexureCoverPageModel.ClaimDetails claim = new AnnexureCoverPageModel.ClaimDetails();
			BeanUtils.copyProperties(entity, claim);
			data.setClaimDetails(claim);

			// Insured Information Section
			AnnexureCoverPageModel.InsuredInformation insured = new AnnexureCoverPageModel.InsuredInformation();
			insured.setName(entity.getInsuredName());
			insured.setAddress(entity.getInsuredAddress());
			insured.setEmail(entity.getInsuredEmail());
			insured.setContact(entity.getInsuredContact());
			data.setInsuredInformation(insured);

			// Personal Details Section
			AnnexureCoverPageModel.PersonalDetails personal = new AnnexureCoverPageModel.PersonalDetails();
			BeanUtils.copyProperties(entity, personal);
			data.setPersonalDetails(personal);

			// Bank Details Section
			AnnexureCoverPageModel.BankDetails bank = new AnnexureCoverPageModel.BankDetails();
			BeanUtils.copyProperties(entity, bank);
			data.setBankDetails(bank);

			// Report Details Section
			AnnexureCoverPageModel.ReportDetails report = new AnnexureCoverPageModel.ReportDetails();
			report.setTitle(entity.getReportTitle());
			report.setYear(entity.getReportYear());
			data.setReportDetails(report);

			// Copyright Section
			AnnexureCoverPageModel.Copyright copyright = new AnnexureCoverPageModel.Copyright();
			copyright.setYear(entity.getCopyrightYear());
			copyright.setOwner(entity.getCopyrightOwner());
			data.setCopyright(copyright);

			// Task Company Info & Mobile List Reconstruction
			AnnexureCoverPageModel.TaskCompanyInfo task = new AnnexureCoverPageModel.TaskCompanyInfo();
			task.setCompanyName(entity.getTaskCompanyName());
			task.setType(entity.getTaskType());
			task.setIrdaRegistration(entity.getIrdaRegistration());
			task.setIrdaValidTill(entity.getIrdaValidTill());
			task.setOfficeAddress(entity.getOfficeAddress());

			List<String> mobiles = new ArrayList<>();
			if (entity.getMobileNo1() != null)
				mobiles.add(entity.getMobileNo1());
			if (entity.getMobileNo2() != null)
				mobiles.add(entity.getMobileNo2());
			task.setMobileNumbers(mobiles);
			data.setTaskCompanyInfo(task);

			// Theme Section
			AnnexureCoverPageModel.Theme theme = new AnnexureCoverPageModel.Theme();
			theme.setCurrentTheme(entity.getCurrentTheme());
			theme.setSelectedPattern(entity.getSelectedPattern());
			theme.setPrintFriendlyMode(entity.isPrintFriendlyMode());
			data.setTheme(theme);

			// Link Data to Model
			model.setCoverPageData(data);

			response.setData(model);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");

		} catch (Exception e) {
			log.error("Error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error: " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel saveAboutClaim(AboutClaimModel request) {
		ResponseModel response = new ResponseModel();
		try {
			Long cattleId = request.getMetaData().getCattleIntimationGenId();
			AboutClaim entity = aboutClaimRepo.findByCattleIntimationGenId(cattleId).orElse(new AboutClaim());
			entity.setCattleIntimationGenId(cattleId);
			entity.setCompanyGenId(request.getMetaData().getCompanyGenId());

			if (request.getReportHeader() != null)
				BeanUtils.copyProperties(request.getReportHeader(), entity);
			if (request.getPolicyInformation() != null)
				BeanUtils.copyProperties(request.getPolicyInformation(), entity);
			if (request.getInsuranceDetails() != null)
				BeanUtils.copyProperties(request.getInsuranceDetails(), entity);
			if (request.getAdditionalInformation() != null)
				BeanUtils.copyProperties(request.getAdditionalInformation(), entity);
			if (request.getLossAndSurveyDetails() != null)
				BeanUtils.copyProperties(request.getLossAndSurveyDetails(), entity);
			if (request.getNotes() != null)
				BeanUtils.copyProperties(request.getNotes(), entity);
			if (entity.getAboutClaimGenId() != null) {
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			}

			aboutClaimRepo.save(entity);

			if (entity.getAboutClaimGenId() == null || entity.getAboutClaimGenId() == 0L) {
				CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
						.findById(request.getMetaData().getCattleIntimationGenId()).orElse(null);

				// cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_CLAIM_UPLOADED);
				// cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				// ✅ NEW FIXED CODE
				if (cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED) {
					cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED);
					cattleIntimationDetailsRepo.save(cattleIntimationDetails);
				}
			}

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Claim details saved successfully");
			response.setData(request);
		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error: " + e.getMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getAboutClaim(Long cattleIntimationGenId) {
		String methodName = "getAboutClaim";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Fetching About Claim details for ID: " + cattleIntimationGenId);

			AboutClaim entity = aboutClaimRepo.findByCattleIntimationGenId(cattleIntimationGenId).orElse(null);

			if (entity == null) {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No claim record found");
				return response;
			}

			AboutClaimModel model = new AboutClaimModel();

			// Report Header
			AboutClaimModel.ReportHeader header = new AboutClaimModel.ReportHeader();
			BeanUtils.copyProperties(entity, header);
			model.setReportHeader(header);

			// Policy Information
			AboutClaimModel.PolicyInformation policy = new AboutClaimModel.PolicyInformation();
			BeanUtils.copyProperties(entity, policy);
			model.setPolicyInformation(policy);

			// Insurance Details
			AboutClaimModel.InsuranceDetails insurance = new AboutClaimModel.InsuranceDetails();
			BeanUtils.copyProperties(entity, insurance);
			model.setInsuranceDetails(insurance);

			// Additional Information
			AboutClaimModel.AdditionalInformation additional = new AboutClaimModel.AdditionalInformation();
			additional.setAdditionalBox1(entity.getAdditionalBox1());
			model.setAdditionalInformation(additional);

			// Loss and Survey Details
			AboutClaimModel.LossAndSurveyDetails loss = new AboutClaimModel.LossAndSurveyDetails();
			BeanUtils.copyProperties(entity, loss);
			model.setLossAndSurveyDetails(loss);

			// Notes
			AboutClaimModel.Notes notes = new AboutClaimModel.Notes();
			notes.setNotesBox1(entity.getNotesBox1());
			model.setNotes(notes);

			// MetaData
			AboutClaimModel.MetaData meta = new AboutClaimModel.MetaData();
			meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
			meta.setCompanyGenId(entity.getCompanyGenId());
			model.setMetaData(meta);

			response.setData(model);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");

		} catch (Exception e) {
			log.error("Error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error: " + e.getLocalizedMessage());
		}
		return response;
	}

//	-- parikshit chnage 12-01-2026 -- start
	@Override
	public ResponseModel saveCattleCoordinates(CattleCoordinatesModel cattleCoordinatesModel) {
		String methodName = "saveCattleCoordinates";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving cattel Coordinates by  cattleIntimationGenId : "
					+ cattleCoordinatesModel.getCattleIntimationGenId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			if (cattleCoordinatesModel.getCoordinates() != null && !cattleCoordinatesModel.getCoordinates().isEmpty()) {
				for (Coordinates coordinates : cattleCoordinatesModel.getCoordinates()) {

					CattleCoordinates cattleCoordinates = null;

					if (coordinates.getCattleCoordinatesGenId() != null
							&& coordinates.getCattleCoordinatesGenId() != 0L) {
						cattleCoordinates = cattleCoordinatesRepo.findById(coordinates.getCattleCoordinatesGenId())
								.orElse(null);

						if (cattleCoordinates == null) {
							cattleCoordinates = new CattleCoordinates();
							cattleCoordinates.setUpdatedBy(cattleCoordinatesModel.getCompanyGenId());
							cattleCoordinates.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
						} else {
							cattleCoordinates.setCreatedBy(cattleCoordinatesModel.getCompanyGenId());
						}
						cattleCoordinates.setAssetDetail(cattleCoordinatesModel.getAssetDetail());
						cattleCoordinates.setCattleIntimationGenId(cattleCoordinatesModel.getCattleIntimationGenId());
						cattleCoordinates.setCompanyGenId(cattleCoordinatesModel.getCompanyGenId());
						cattleCoordinates.setReferenceNo(cattleCoordinatesModel.getReferenceNo());

					} else {
						cattleCoordinates = new CattleCoordinates();
						cattleCoordinates.setAssetDetail(cattleCoordinatesModel.getAssetDetail());
						cattleCoordinates.setCattleIntimationGenId(cattleCoordinatesModel.getCattleIntimationGenId());
						cattleCoordinates.setCompanyGenId(cattleCoordinatesModel.getCompanyGenId());
						cattleCoordinates.setReferenceNo(cattleCoordinatesModel.getReferenceNo());
						cattleCoordinates.setCreatedBy(cattleCoordinatesModel.getCompanyGenId());
					}

					cattleCoordinates.setLatitude(coordinates.getLatitude());
					cattleCoordinates.setLongitude(coordinates.getLongitude());
					cattleCoordinates.setAddress(coordinates.getAddress());
					CattleCoordinates savedCattleCoordinates = cattleCoordinatesRepo.save(cattleCoordinates);
					coordinates.setCattleCoordinatesGenId(savedCattleCoordinates.getCattleCoordinatesGenId());

					log.info("Respond : Data saved Successfully -- cattel Coordinates by  cattleIntimationGenId : "
							+ cattleCoordinatesModel.getCattleIntimationGenId() + "  Method Name" + methodName
							+ " Class : " + this.getClass());
				}
			}

			log.info("Respond : Data saved Successfully -- cattel Coordinates by  cattleIntimationGenId : "
					+ cattleCoordinatesModel.getCattleIntimationGenId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			response.setData(cattleCoordinatesModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel Coordinates details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getCattleCoordinates(Long cattleIntimationGenId) {
		String methodName = "getCattleCoordinates";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : fetching cattle Coordinates by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			List<CattleCoordinates> cattleCoordinatesList = cattleCoordinatesRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (cattleCoordinatesList.isEmpty()) {
				log.info("Response : No Data Found in db : cattel intimation details by  cattleIntimationGenId: "
						+ cattleIntimationGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage(" No Data Found in db : cattel Coordinates details by  cattelIntimationGenId:"
						+ cattleIntimationGenId);

				return response;
			}

			CattleCoordinates first = cattleCoordinatesList.get(0);

			CattleCoordinatesModel model = new CattleCoordinatesModel();
			model.setCattleIntimationGenId(first.getCattleIntimationGenId());
			model.setAssetDetail(first.getAssetDetail());
			model.setReferenceNo(first.getReferenceNo());
			model.setCompanyGenId(first.getCompanyGenId());

			List<CattleCoordinatesModel.Coordinates> coordinatesList = cattleCoordinatesList.stream().map(e -> {
				CattleCoordinatesModel.Coordinates c = new CattleCoordinatesModel.Coordinates();
				c.setCattleCoordinatesGenId(e.getCattleCoordinatesGenId());
				c.setLatitude(e.getLatitude());
				c.setLongitude(e.getLongitude());
				c.setAddress(e.getAddress());
				c.setCreatedDtm(e.getCreatedDtm());
				c.setUpdatedDtm(e.getUpdatedDtm());
				return c;
			}).toList();

			model.setCoordinates(coordinatesList);

			log.info("Respond : Data found Successfully -- cattel Coordinates by  cattleIntimationGenId : "
					+ cattleIntimationGenId + "  Method Name" + methodName + " Class : " + this.getClass());

			response.setData(model);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel Coordinates details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

//	-- parikshit chnage 12-01-2026 -- end

	@Override
	public ResponseModel saveCattleSchedule(CattleScheduleTabModel request) {

		ResponseModel response = new ResponseModel();

		try {
			Long cattleIntimationGenId = request.getMetaData().getCattleIntimationGenId();
			String createdBy = request.getMetaData().getCreatedBy();

			Optional<CattleScheduleTab> optional = cattleScheduleRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			CattleScheduleTab entity;

			if (optional.isPresent()) {
				// UPDATE
				entity = optional.get();
				entity.setUpdatedBy(createdBy);
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				// INSERT
				entity = new CattleScheduleTab();
				entity.setCattleIntimationGenId(cattleIntimationGenId);
				entity.setCreatedBy(createdBy);
				// createdDtm DB / default se hi set ho rahi hai
			}

			// DATA MAPPING
			entity.setScheduleRecipientAuthority(request.getData().getScheduleRecipientAuthority());
			entity.setScheduleCompanyName(request.getData().getScheduleCompanyName());
			entity.setScheduleCompanyAddress(request.getData().getScheduleCompanyAddress());
			entity.setScheduleContent(request.getData().getScheduleContent());

			// SAVE
			CattleScheduleTab savedEntity = cattleScheduleRepo.save(entity);

			/* ========= ENTITY → RESPONSE MODEL ========= */

			CattleScheduleTabModel responseModel = new CattleScheduleTabModel();

			// DATA
			CattleScheduleTabModel.ScheduleData data = new CattleScheduleTabModel.ScheduleData();
			data.setScheduleRecipientAuthority(savedEntity.getScheduleRecipientAuthority());
			data.setScheduleCompanyName(savedEntity.getScheduleCompanyName());
			data.setScheduleCompanyAddress(savedEntity.getScheduleCompanyAddress());
			data.setScheduleContent(savedEntity.getScheduleContent());

			// METADATA (🔥 FIX HERE)
			CattleScheduleTabModel.ScheduleMetadata metaData = new CattleScheduleTabModel.ScheduleMetadata();
			metaData.setCattleIntimationGenId(savedEntity.getCattleIntimationGenId());
			metaData.setCreatedBy(savedEntity.getCreatedBy());
			metaData.setUpdatedBy(savedEntity.getUpdatedBy());
			metaData.setCreatedDtm(savedEntity.getCreatedDtm());
			metaData.setUpdatedDtm(savedEntity.getUpdatedDtm());

			responseModel.setData(data);
			responseModel.setMetaData(metaData);

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle schedule saved successfully");
			response.setData(responseModel);

		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			// response.setMessage("Error while saving cattle schedule");
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getCattleSchedule(Long cattleIntimationGenId) {

		String methodName = "getCattleSchedule";
		ResponseModel response = new ResponseModel();

		try {
			// 1️⃣ VALIDATION
			if (cattleIntimationGenId == null || cattleIntimationGenId == 0) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("CattleIntimationGenId is mandatory");
				return response;
			}

			// 2️⃣ FETCH DATA
			Optional<CattleScheduleTab> optionalEntity = cattleScheduleRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (optionalEntity.isEmpty()) {
				response.setHttpStatus(HttpStatus.NOT_FOUND);
				response.setMessage("Cattle schedule not found");
				return response;
			}

			CattleScheduleTab entity = optionalEntity.get();

			// 3️⃣ ENTITY → MODEL
			CattleScheduleTabModel model = new CattleScheduleTabModel();

			// DATA
			CattleScheduleTabModel.ScheduleData data = new CattleScheduleTabModel.ScheduleData();
			data.setScheduleRecipientAuthority(entity.getScheduleRecipientAuthority());
			data.setScheduleCompanyName(entity.getScheduleCompanyName());
			data.setScheduleCompanyAddress(entity.getScheduleCompanyAddress());
			data.setScheduleContent(entity.getScheduleContent());

			// METADATA (🔥 FIX HERE)
			CattleScheduleTabModel.ScheduleMetadata metaData = new CattleScheduleTabModel.ScheduleMetadata();
			metaData.setCattleIntimationGenId(entity.getCattleIntimationGenId());
			metaData.setCreatedBy(entity.getCreatedBy());
			metaData.setUpdatedBy(entity.getUpdatedBy());
			metaData.setCreatedDtm(entity.getCreatedDtm());
			metaData.setUpdatedDtm(entity.getUpdatedDtm());

			model.setData(data);
			model.setMetaData(metaData);

			// 4️⃣ RESPONSE
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle schedule fetched successfully");
			response.setData(model);

		} catch (Exception e) {

			log.error("Error in {} : {}", methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			// response.setMessage("Error while fetching cattle schedule");
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveCattleParameters(CattleParametersTabModel request) {

		String methodName = "saveCattleParameters";
		ResponseModel response = new ResponseModel();

		try {

			/* ===================== VALIDATION ===================== */

			if (request == null || request.getMetaData() == null
					|| request.getMetaData().getCattleIntimationGenId() == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
				return response;
			}

			Long cattleIntimationGenId = request.getMetaData().getCattleIntimationGenId();
			String user = request.getMetaData().getCreatedBy();

			/* ===================== CHECK INTIMATION EXISTS ===================== */

			if (!cattleIntimationDetailsRepo.existsById(cattleIntimationGenId)) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Cattle Intimation not found");
				return response;
			}

			/* ===================== FIND / CREATE ENTITY ===================== */

			Optional<CattleParametersTab> optional = cattleParametersRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			CattleParametersTab entity;

			if (optional.isPresent()) {
				// UPDATE
				entity = optional.get();
				entity.setUpdatedBy(user);
				entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				// INSERT
				entity = new CattleParametersTab();
				entity.setCattleIntimationGenId(cattleIntimationGenId);
				entity.setCreatedBy(user);
				entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
			}

			/* ===================== SET DATA ===================== */

			if (request.getData() != null) {
				entity.setParametersContent(request.getData().getParametersContent());
				entity.setPreValuationContent(request.getData().getPreValuationContent());
			}

			/* ===================== SAVE & GET DB STATE ===================== */

			CattleParametersTab savedEntity = cattleParametersRepo.save(entity);

			/* ===================== ENTITY → MODEL ===================== */

			CattleParametersTabModel responseModel = new CattleParametersTabModel();

			// DATA
			CattleParametersTabModel.ParametersData data = new CattleParametersTabModel.ParametersData();
			data.setParametersContent(savedEntity.getParametersContent());
			data.setPreValuationContent(savedEntity.getPreValuationContent());

			// METADATA (AUDIT FIELDS)
			CattleParametersTabModel.ParametersMetadata metaData = new CattleParametersTabModel.ParametersMetadata();
			metaData.setCattleIntimationGenId(savedEntity.getCattleIntimationGenId());
			metaData.setCreatedBy(savedEntity.getCreatedBy());
			metaData.setUpdatedBy(savedEntity.getUpdatedBy());
			metaData.setCreatedDtm(savedEntity.getCreatedDtm());
			metaData.setUpdatedDtm(savedEntity.getUpdatedDtm());

			responseModel.setData(data);
			responseModel.setMetaData(metaData);

			/* ===================== RESPONSE ===================== */

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle parameters saved successfully");
			response.setData(responseModel);

		} catch (Exception e) {

			log.error("Error while saving cattle parameters | Method : {} | Error : {}", methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			// response.setMessage("Error while saving cattle parameters");
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getCattleParameters(Long cattleIntimationGenId) {

		ResponseModel response = new ResponseModel();

		try {

			/* ===================== VALIDATION ===================== */

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
				return response;
			}

			/* ===================== FETCH ===================== */

			Optional<CattleParametersTab> optional = cattleParametersRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (optional.isEmpty()) {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No cattle parameters found");
				return response;
			}

			CattleParametersTab entity = optional.get();

			/* ===================== ENTITY → MODEL ===================== */

			CattleParametersTabModel model = new CattleParametersTabModel();

			// DATA
			CattleParametersTabModel.ParametersData data = new CattleParametersTabModel.ParametersData();
			data.setParametersContent(entity.getParametersContent());
			data.setPreValuationContent(entity.getPreValuationContent());

			// METADATA (FULL AUDIT INFO)
			CattleParametersTabModel.ParametersMetadata meta = new CattleParametersTabModel.ParametersMetadata();
			meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
			meta.setCreatedBy(entity.getCreatedBy());
			meta.setUpdatedBy(entity.getUpdatedBy());
			meta.setCreatedDtm(entity.getCreatedDtm());
			meta.setUpdatedDtm(entity.getUpdatedDtm());

			model.setData(data);
			model.setMetaData(meta);

			/* ===================== RESPONSE ===================== */

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Cattle parameters fetched successfully");
			response.setData(model);

		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			// response.setMessage("Error while fetching cattle parameters");
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel saveCattleReport(MultipartFile htmlFile, Long cattleIntimationGenId, String docName) {
		String methodName = "saveCattleReport";
		ResponseModel response = new ResponseModel();
		byte[] pdfBytes = null;

		try {
			log.info("Request : saving Cattle Report by cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
					.findById(cattleIntimationGenId).orElse(null);

			if (cattleIntimationDetails == null) {
				log.info("Response : NO cattle Intimation Details found by cattleIntimationGenId : "
						+ cattleIntimationGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage(
						"NO cattle Intimation Details found by cattleIntimationGenId : " + cattleIntimationGenId);
				return response;
			}

			pdfBytes = new Utils().generatePdfFromHtml(htmlFile);

			String fileName = (docName != null && !docName.trim().equals("")) ? docName
					: "Cattle_report" + cattleIntimationDetails.getCattleIntimationGenId();

			if (pdfBytes != null && pdfBytes.length != 0) {

				ResponseEntity<ApacheModel> dmsResponse = fileSystem.saveDMS(pdfBytes,
						cattleIntimationDetails.getReferenceNo(), "report");
				if (dmsResponse != null) {
					log.info("Respond : Report saved in DMS successfully " + " Method Name" + methodName + " Class : "
							+ this.getClass());
					ApacheModel apacheModel = (ApacheModel) dmsResponse.getBody();
					List<FinalDocumentSubmission> docList = finalDocumentSubmissionRepo
							.findByCompanyGenIdAndAndInsurenceGenIdAndDocName(cattleIntimationDetails.getCompanyGenId(),
									cattleIntimationGenId, fileName);
					FinalDocumentSubmission doc = new FinalDocumentSubmission();
					if (docList == null || docList.isEmpty()) {
						doc = new FinalDocumentSubmission();
					} else {
						doc = docList.get(0);
						fileSystem.deleteFileByReferenceNoAndUid(doc.getDocUuid(), doc.getReferenceNo(),
								CommonConstants.DOC_TYPE_FOLDER_REPORT);
					}

					doc.setDocName(fileName);
					doc.setDocType("pdf");
					doc.setDocUuid(apacheModel.getUuid());
					doc.setDocUploadTime(new Timestamp(System.currentTimeMillis()));
					doc.setVehicleNumber(cattleIntimationDetails.getAssetDetail());
					doc.setCompanyGenId(cattleIntimationDetails.getCompanyGenId());
					doc.setInsurenceGenId(cattleIntimationDetails.getCattleIntimationGenId());
					doc.setReferenceNo(cattleIntimationDetails.getReferenceNo());
					doc.setUploadType(CommonConstants.DOC_TYPE_FOLDER_REPORT);

					FinalDocumentSubmission savedDoc = finalDocumentSubmissionRepo.saveAndFlush(doc);
					log.info("Respond : report doc info saved in db successfully " + " Method Name" + methodName
							+ " Class : " + this.getClass());

					log.info("Respond : cattle Invoice saved in DMS successfully " + " Method Name" + methodName
							+ " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.OK);
					response.setMessage("Report Generated successfully");
					response.setData(savedDoc);
				} else {
					log.info("Respond : Report saved in DMS unsuccessfully " + " Method Name" + methodName + " Class : "
							+ this.getClass());
				}

			} else {
				log.info("Response : unsuccessful -- saving Cattle InvoiceReport by cattleIntimationGenId : "
						+ cattleIntimationGenId + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.FAILED_DEPENDENCY);
				response.setMessage("unsuccessful - saving Cattle InvoiceReport");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving InvoiceReport ,error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel saveCattleAnnexureChecklist(CattleAnnexureChecklistModel cattleAnnexureChecklistModel) {
		String methodName = "saveCattleAnnexureChecklist";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Saving cattel Annexure Checklist details by  CattleIntimationGenId : "
					+ cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
			CattleAnnexureChecklist cattleAnnexureChecklist = cattleAnnexureChecklistRepo
					.findByCattleIntimationGenId(cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId());

			if (cattleAnnexureChecklist != null) {
				cattleAnnexureChecklist.setUpdatedBy(cattleAnnexureChecklistModel.getMetaData().getUpdatedBy());
				cattleAnnexureChecklist.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			} else {
				cattleAnnexureChecklist = new CattleAnnexureChecklist();
				cattleAnnexureChecklist.setCreatedBy(cattleAnnexureChecklistModel.getMetaData().getCreatedBy());
				cattleAnnexureChecklist.setCompanyGenId(cattleAnnexureChecklistModel.getMetaData().getCompanyGenId());
				cattleAnnexureChecklist.setCattleIntimationGenId(
						cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId());

			}
			BeanUtils.copyProperties(cattleAnnexureChecklistModel, cattleAnnexureChecklist,
					"cattleAnnexureChecklistGenId");

			CattleAnnexureChecklist savedCattleAnnexureChecklist = cattleAnnexureChecklistRepo
					.save(cattleAnnexureChecklist);

			BeanUtils.copyProperties(savedCattleAnnexureChecklist, cattleAnnexureChecklistModel);

			cattleAnnexureChecklistModel.getMetaData().setCreatedBy(savedCattleAnnexureChecklist.getCreatedBy());
			cattleAnnexureChecklistModel.getMetaData().setUpdatedBy(savedCattleAnnexureChecklist.getUpdatedBy());

			response.setData(cattleAnnexureChecklistModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info(
					"Respond : data save successfully for cattel Annexure Checklist details by  CattleIntimationGenId : "
							+ cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() + "  Method Name"
							+ methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel Annexure Checklist details ,error : "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getCattleAnnexureChecklist(Long cattleIntimationGenId) {
		String methodName = "getCattleAnnexureChecklist";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding cattel AnnexureChecklist by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			CattleAnnexureChecklist cattleAnnexureChecklist = cattleAnnexureChecklistRepo
					.findByCattleIntimationGenId(cattleIntimationGenId);

			if (cattleAnnexureChecklist != null) {
				CattleAnnexureChecklistModel cattleAnnexureChecklistModel = new CattleAnnexureChecklistModel();
				MetaDataModel metaData = new MetaDataModel();

				BeanUtils.copyProperties(cattleAnnexureChecklist, cattleAnnexureChecklistModel);
				metaData.setCattleIntimationGenId(cattleAnnexureChecklist.getCattleIntimationGenId());
				metaData.setCompanyGenId(cattleAnnexureChecklist.getCompanyGenId());
				metaData.setCreatedBy(cattleAnnexureChecklist.getCreatedBy());
				metaData.setUpdatedBy(cattleAnnexureChecklist.getUpdatedBy());
				cattleAnnexureChecklistModel.setMetaData(metaData);

				response.setData(cattleAnnexureChecklistModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");

			} else {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data found in db");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel AnnexureChecklist " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getAboutLossByType(String nonMotorType) {

		String methodName = "getAboutLossByType";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Fetch AboutLoss by nonMotorType : {} Method : {} Class : {}", nonMotorType, methodName,
					this.getClass());

			// ✅ validation
			if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
				log.warn("Invalid nonMotorType received");

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("nonMotorType is required");
				return response;
			}

			String type = nonMotorType.toUpperCase().trim();

			// ✅ DB call
			cattleAboutLossMaster entity = cattleAboutLossRepo.findByNonMotorType(type);

			if (entity != null) {

				// 👉 only required data return
				CattleAboutLossModel model = new CattleAboutLossModel();
				model.setNonMotorType(entity.getNonMotorType());
				model.setHtmlBody(entity.getHtmlBody());

				response.setData(model);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched successfully");

				log.info("Response : Data found for type : {}", type);

			} else {

				log.warn("No data found for type : {}", type);

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found for type : " + type);
			}

		} catch (Exception e) {

			log.error("Error in {} Method, Class : {} Error : {}", methodName, this.getClass(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel getCommunicationByType(String nonMotorType) {
		String methodName = "getCommunicationByType";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Fetch Communication by nonMotorType : {} Method : {} Class : {}", nonMotorType, methodName,
					this.getClass());

			// ✅ validation
			if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
				log.warn("Invalid nonMotorType received");

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("nonMotorType is required");
				return response;
			}

			String type = nonMotorType.toUpperCase().trim();

			// ✅ DB call
			CommuncationMaster entity = communicationMasterRepo.findByNonMotorType(type);

			if (entity != null) {

				// 👉 only required data return
				CommunicationMasterModel model = new CommunicationMasterModel();
				model.setNonMotorType(entity.getNonMotorType());
				model.setHtmlBody(entity.getHtmlBody());

				response.setData(model);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched successfully");

				log.info("Response : Data found for type : {}", type);

			} else {

				log.warn("No data found for type : {}", type);

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found for type : " + type);
			}

		} catch (Exception e) {

			log.error("Error in {} Method, Class : {} Error : {}", methodName, this.getClass(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}
	
	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveMarineCommunication(MarineCommunicationModel request) {
		ResponseModel response = new ResponseModel();

	    try {

	        Long cattleId =
	            request.getMetaData().getCattleIntimationGenId();

	        MarineCommunication entity =
	            marineCommunicationRepo
	                .findByCattleIntimationGenId(cattleId)
	                .orElse(new MarineCommunication());

	        entity.setCattleIntimationGenId(cattleId);

	        entity.setReportId(request.getReportId());
	        entity.setReportType(request.getReportType());
	        entity.setPageSection(request.getPageSection());

	        entity.setPreservationContent(
	            request.getData().getPreservationContent());

	        entity.setPreservationRemark(
	            request.getData().getPreservationRemark());

	        entity.setSegregationContent(
	            request.getData().getSegregationContent());

	        entity.setSegregationSteps(
	            request.getData().getSegregationSteps());

	        entity.setProximateCause(
	            request.getData().getProximateCause());

	        entity.setLorRemark(
	            request.getData().getLorRemark());

	        entity.setCommunicationInsurer(
	            request.getData().getCommunicationInsurer());

	        entity.setFormVersion(
	            request.getMetaData().getFormVersion());

	        entity.setCompanyGenId(
	            request.getMetaData().getCompanyGenId());

	        if (entity.getCommunicationGenId() != null) {
	            entity.setUpdatedDtm(
	                new Timestamp(System.currentTimeMillis()));
	        }

	        marineCommunicationRepo.save(entity);
	        
	        aboutLossLorRepo.deleteByCattleIntimationGenId(cattleId);

	        if (request.getData().getLorRequirements() != null) {

	            for (MarineCommunicationModel.LorRequirementModel lorModel
	                    : request.getData().getLorRequirements()) {

	                AboutLossLor lorEntity = new AboutLossLor();

	                lorEntity.setCattleIntimationGenId(cattleId);

	                lorEntity.setSerialNumberLeft(
	                        lorModel.getSerialNumberLeft());

	                lorEntity.setRequirementLeftHTML(
	                        lorModel.getRequirementLeftHTML());

	                lorEntity.setSerialNumberRight(
	                        lorModel.getSerialNumberRight());

	                lorEntity.setRequirementRightHTML(
	                        lorModel.getRequirementRightHTML());

	                aboutLossLorRepo.save(lorEntity);
	            }
	        }

	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage(
	            "Marine Communication saved successfully");
	        response.setData(request);

	    } catch (Exception e) {

	        response.setHttpStatus(
	            HttpStatus.EXPECTATION_FAILED);

	        response.setMessage(
	            "Error : " + e.getLocalizedMessage());
	    }

	    return response;
	}

	@Override
	public ResponseModel getMarineCommunication(Long cattleIntimationGenId) {
		 ResponseModel response = new ResponseModel();

		    try {

		        MarineCommunication entity =
		            marineCommunicationRepo
		                .findByCattleIntimationGenId(
		                    cattleIntimationGenId)
		                .orElse(null);

		        if (entity == null) {

		            response.setHttpStatus(
		                HttpStatus.NO_CONTENT);

		            response.setMessage(
		                "No communication data found");

		            return response;
		        }

		        MarineCommunicationModel model =
		            new MarineCommunicationModel();

		        model.setReportId(entity.getReportId());
		        model.setReportType(entity.getReportType());
		        model.setPageSection(entity.getPageSection());

		        MarineCommunicationModel.CommunicationData data =
		            new MarineCommunicationModel.CommunicationData();

		        data.setPreservationContent(
		            entity.getPreservationContent());

		        data.setPreservationRemark(
		            entity.getPreservationRemark());

		        data.setSegregationContent(
		            entity.getSegregationContent());

		        data.setSegregationSteps(
		            entity.getSegregationSteps());

		        data.setProximateCause(
		            entity.getProximateCause());

		        data.setLorRemark(
		            entity.getLorRemark());

		        data.setCommunicationInsurer(
		            entity.getCommunicationInsurer());
		        
		        List<AboutLossLor> lorEntities =
		                aboutLossLorRepo.findByCattleIntimationGenId(
		                        cattleIntimationGenId);

		        List<MarineCommunicationModel.LorRequirementModel> lorList =
		                new ArrayList<>();

		        int sequenceId = 1;

		        if (lorEntities != null) {

		            for (AboutLossLor lorEntity : lorEntities) {

		                MarineCommunicationModel.LorRequirementModel lorModel =
		                        new MarineCommunicationModel.LorRequirementModel();

		                lorModel.setId(sequenceId++);

		                lorModel.setSerialNumberLeft(
		                        lorEntity.getSerialNumberLeft());

		                lorModel.setRequirementLeftHTML(
		                        lorEntity.getRequirementLeftHTML());

		                lorModel.setSerialNumberRight(
		                        lorEntity.getSerialNumberRight());

		                lorModel.setRequirementRightHTML(
		                        lorEntity.getRequirementRightHTML());

		                lorList.add(lorModel);
		            }
		        }

		        data.setLorRequirements(lorList);

		        model.setData(data);

		        MarineCommunicationModel.CommunicationMetadata meta =
		            new MarineCommunicationModel.CommunicationMetadata();

		        meta.setFormVersion(entity.getFormVersion());
		        meta.setCompanyGenId(entity.getCompanyGenId());
		        meta.setCattleIntimationGenId(
		            entity.getCattleIntimationGenId());

		        model.setMetaData(meta);

		        response.setData(model);
		        response.setHttpStatus(HttpStatus.OK);
		        response.setMessage("Data fetched successfully");

		    } catch (Exception e) {

		        response.setHttpStatus(
		            HttpStatus.EXPECTATION_FAILED);

		        response.setMessage(
		            "Error : " + e.getLocalizedMessage());
		    }

		    return response;
	}

	@Override
	public ResponseModel getConclusionByType(String nonMotorType) {
		String methodName = "getConclusionByType";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Fetch Conclusion by nonMotorType : {} Method : {} Class : {}", nonMotorType, methodName,
					this.getClass());

			// ✅ validation
			if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
				log.warn("Invalid nonMotorType received");

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("nonMotorType is required");
				return response;
			}

			String type = nonMotorType.toUpperCase().trim();

			// ✅ DB call
			ConclusionMaster entity = conclusionMasterRepo.findByNonMotorType(type);

			if (entity != null) {

				// 👉 only required data return
				ConclusionMasterModel model = new ConclusionMasterModel();
				model.setNonMotorType(entity.getNonMotorType());
				model.setHtmlBody(entity.getHtmlBody());

				response.setData(model);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched successfully");

				log.info("Response : Data found for type : {}", type);

			} else {

				log.warn("No data found for type : {}", type);

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found for type : " + type);
			}

		} catch (Exception e) {

			log.error("Error in {} Method, Class : {} Error : {}", methodName, this.getClass(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}
	
}
