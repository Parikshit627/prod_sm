package com.misc.serviceImpl;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
import org.springframework.stereotype.Service;

import com.misc.constant.CommonConstants;
import com.misc.entity.CattleComments;
import com.misc.entity.CattleIntimationDetails;
import com.misc.entity.Efficiency;
import com.misc.entity.FeatureMaster;
import com.misc.entity.InspectionCardField;
import com.misc.entity.InspectionComments;
import com.misc.entity.InspectionCardMaster;
import com.misc.entity.InspectionFieldMaster;
import com.misc.entity.InspectionForm;
import com.misc.entity.InspectionMasterCard;
import com.misc.entity.InspectionReferenceNoCounter;
import com.misc.entity.InspectionValuation;
import com.misc.entity.Registered;
import com.misc.entity.Status;
import com.misc.entity.UserFeatureOverride;
import com.misc.helper.FileSystem;
import com.misc.model.InspectionCardMasterModel;
import com.misc.model.InspectionCardModel;
import com.misc.model.InspectionCommentsModel;
import com.misc.model.InspectionDetailModel;
import com.misc.model.InspectionValuationModel;
import com.misc.model.InspectionFieldMasterModel;
import com.misc.model.InspectionFieldModel;
import com.misc.model.InspectionFullSheetModel;
import com.misc.model.MetaDataModel;
import com.misc.model.ResponseModel;
import com.misc.service.InspectionService;

import jakarta.transaction.Transactional;

@Service
public class InspectionServiceImp extends AbstractMasterRepository implements InspectionService {

	Logger log = LoggerFactory.getLogger(CattleServiceImpl.class);

	@Autowired
	FileSystem fileSystem;

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveInspectionDetails(InspectionDetailModel inspectionDetailModel) {
		String methodName = "saveInspectionDetails";
		ResponseModel response = new ResponseModel();
		Efficiency efficiency = null;
		try {
			log.info("Request : Saving Inspection details by  CreatedBy: "
					+ inspectionDetailModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			InspectionForm inspectionForm = null;

			if (inspectionDetailModel.getMetaData().getInspectionGenId() != null
					&& inspectionDetailModel.getMetaData().getInspectionGenId() != 0L) {

				inspectionForm = inspectionRepo
						.findById(inspectionDetailModel.getMetaData().getInspectionGenId()).orElse(null);
				if (inspectionForm != null) {
					inspectionForm.setUpdatedBy(inspectionDetailModel.getMetaData().getUpdatedBy());
				} else {
					log.info("Response : No Data Found in db : Inspection details by  InspectionGenId: "
							+ inspectionDetailModel.getMetaData().getInspectionGenId() + "  Method Name"
							+ methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage(" No Data Found in db : Inspection details by  InspectionGenId:"
							+ inspectionDetailModel.getMetaData().getInspectionGenId());
					return response;

				}

			} else {
				inspectionForm = new InspectionForm();
				// inspectionForm.setReferenceNo(generateRefrenceNo(inspectionDetailModel));
				inspectionForm.setCreatedBy(inspectionDetailModel.getMetaData().getCreatedBy());
				inspectionForm.setCurrentStatus(CommonConstants.BASIC_INITIAL_DETAILS);
				
				inspectionForm.setReferenceNo(generateInspectionRefrenceNo(inspectionDetailModel.getMetaData().getCompanyGenId(),inspectionDetailModel.getMetaData().getCreatedBy(),inspectionDetailModel.getCaseType()));

				List<Efficiency> efficiencyList = efficiencyRepo
						.findByUserNameOrderByEfficiencyIdDesc(inspectionDetailModel.getMetaData().getCompanyGenId());

				if (efficiencyList != null && !efficiencyList.isEmpty()) {
					efficiency = efficiencyList.get(0);
					if (efficiency.getAssignedCredit() <= efficiency.getUsedCredit()) {
						log.info("NO credit left for CompanyGenId : " + inspectionDetailModel.getMetaData().getCompanyGenId(),
								"  Method Name" + methodName + " Class : " + this.getClass());
						response.setHttpStatus(HttpStatus.CONFLICT);
						response.setMessage(
								"NO credit left for CompanyGenId : " + inspectionDetailModel.getMetaData().getCompanyGenId());
						return response;
					}
				} else {
					log.error(
							"NO credit details found by CompanyGenId : "
									+ inspectionDetailModel.getMetaData().getCompanyGenId(),
							"  Method Name" + methodName + " Class : " + this.getClass());
					response.setHttpStatus(HttpStatus.CONFLICT);
					response.setMessage("NO credit details found for CompanyGenId : "
							+ inspectionDetailModel.getMetaData().getCompanyGenId());
					return response;
				}

			}

			BeanUtils.copyProperties(inspectionDetailModel, inspectionForm, "InspectionGenId",
					"currentStatus");
			inspectionForm.setCompanyGenId(inspectionDetailModel.getMetaData().getCompanyGenId());
			//

			InspectionForm savedInspectionForm = inspectionRepo
					.save(inspectionForm);

			 inspectionDetailModel.getMetaData().setReferenceNo(savedInspectionForm.getReferenceNo());
			inspectionDetailModel.getMetaData()
					.setInspectionGenId(savedInspectionForm.getInspectionGenId());

			// CattleComments
			if (inspectionDetailModel.getInspectionCommentsModel() != null
					&& !inspectionDetailModel.getInspectionCommentsModel().isEmpty()) {

				List<InspectionCommentsModel> inspectionCommentsModelList = new ArrayList<>();
				;

				for (InspectionCommentsModel inspectionCommentsModel : inspectionDetailModel.getInspectionCommentsModel()) {

					InspectionComments inspectionComments = null;
					if (inspectionCommentsModel.getInspectionCommentsGenId() != null
							&& inspectionCommentsModel.getInspectionCommentsGenId() != 0L) {

						inspectionComments = inspectionCommentsRepo.findById(inspectionCommentsModel.getInspectionCommentsGenId())
								.orElse(null);

						if (inspectionComments != null) {

							inspectionComments.setComments(inspectionCommentsModel.getComments());
							inspectionComments
									.setInspectionGenId(savedInspectionForm.getInspectionGenId());
							inspectionComments.setUpdatedBy(savedInspectionForm.getUpdatedBy());
							inspectionComments.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

							InspectionComments savedInspectionComments = inspectionCommentsRepo.save(inspectionComments);

							inspectionCommentsModel.setInspectionCommentsGenId(savedInspectionComments.getInspectionCommentsGenId());
							inspectionCommentsModelList.add(inspectionCommentsModel);

						} else {
							log.info("Response : No Data Found in db :Comments by cattleCommentsGenId: "
									+ inspectionCommentsModel.getInspectionCommentsGenId() + "  Method Name" + methodName
									+ " Class : " + this.getClass());
						}
					} else {

						inspectionComments = new InspectionComments();
						inspectionComments.setComments(inspectionCommentsModel.getComments());
						inspectionComments
								.setInspectionGenId(savedInspectionForm.getInspectionGenId());
						inspectionComments.setCreatedBy(savedInspectionForm.getCreatedBy());
						inspectionComments.setCreatedByName(inspectionCommentsModel.getCreatedByName());

						InspectionComments savedInspectionComments = inspectionCommentsRepo.save(inspectionComments);

						inspectionCommentsModel.setInspectionCommentsGenId(savedInspectionComments.getInspectionCommentsGenId());
						inspectionCommentsModel.setCreatedDtm(savedInspectionComments.getCreatedDtm());
						inspectionCommentsModelList.add(inspectionCommentsModel);

					}

				}

				inspectionDetailModel.setInspectionCommentsModel(inspectionCommentsModelList);
				log.info("Response : Data save Successfully : cattle Comments by inspectionGenId: "
						+ savedInspectionForm.getInspectionGenId() + "total comments : "
						+ inspectionDetailModel.getInspectionCommentsModel().size() + "  Method Name" + methodName
						+ " Class : " + this.getClass());
			}

			if (efficiency != null) {
				if (efficiency.getPlan() != null) {
					Set<String> features = planFeatureMappingRepo
							.getPlanFeatures(efficiency.getPlan().getPricingGenId())
							.stream()
							.map(FeatureMaster::getFeatureCode)
							.collect(Collectors.toSet());

					List<UserFeatureOverride> overrides = userFeatureOverrideRepo
							.findByCompanyGenId(inspectionDetailModel.getMetaData().getCompanyGenId());

					for (UserFeatureOverride override : overrides) {

						String code = override.getFeature().getFeatureCode();

						if (!override.getAccessGrant()) {
							features.remove(code); // Revoke
						} else {
							features.add(code);
						}
					}

					efficiency.setFeatures(features);

				}
				Integer token = userPricingMasterRepo.findTokenByFeatureCodeAndCompanyGenId(CommonConstants.CATTLE_FEATURE,
						inspectionDetailModel.getMetaData().getCompanyGenId());

				efficiency.setUsedCredit(efficiency.getUsedCredit() + (token != null ? token : 1));
				efficiencyRepo.save(efficiency);
			}

			response.setData(inspectionDetailModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info("Respond : data save successfully for inspection details by CreatedBy: "
					+ inspectionDetailModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel intimation details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getInspectionDetails(Long InspectionGenId, String referenceNo) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding Inspection details by  InspectionGenId : " + InspectionGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			InspectionDetailModel inspectionDetailModel = new InspectionDetailModel();
			MetaDataModel metaDataModel = new MetaDataModel();
			InspectionForm inspectionForm = null;

			if (InspectionGenId != null && InspectionGenId != 0L) {

				inspectionForm = inspectionRepo.findById(InspectionGenId).orElse(null);
				if (inspectionForm != null) {
					log.info(
							"Respond : data fetched successfully for Inspection details by InspectionGenId: "
									+ InspectionGenId + "  Method Name" + methodName + " Class : "
									+ this.getClass());

					BeanUtils.copyProperties(inspectionForm, inspectionDetailModel);
					metaDataModel.setInspectionGenId(inspectionForm.getInspectionGenId());
					metaDataModel.setCompanyGenId(inspectionForm.getCompanyGenId());
					metaDataModel.setCreatedBy(inspectionForm.getCreatedBy());
					metaDataModel.setReferenceNo(inspectionForm.getReferenceNo());
					// metaDataModel.setSource(inspectionForm.getSource());
					// metaDataModel.setFormVersion(inspectionForm.getFormVersion());
					metaDataModel.setUpdatedBy(inspectionForm.getUpdatedBy());

					if (inspectionForm.getCurrentStatus() != null
							&& inspectionForm.getCurrentStatus() != 0) {
						Status status = statusRepo.findByStatusId(inspectionForm.getCurrentStatus());
						if (status != null) {
							// inspectionDetailModel.setCurrentStatusDes(status.getDescription());
						}
					}

					inspectionDetailModel.setMetaData(metaDataModel);

				} else {
					log.info("Response : No Data Found in db : Inspection details by  InspectionGenId: "
							+ InspectionGenId + "  Method Name" + methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage(" No Data Found in db : Inspection details by  InspectionGenId:"
							+ InspectionGenId);

				}

			} else {

				// inspectionForm = inspectionRepo.findByReferenceNo(referenceNo);
				// if (cattleIntimationDetails != null) {
				// log.info("Respond : data fetched successfully for cattel intimation details
				// by referenceNo: "
				// + referenceNo + " Method Name" + methodName + " Class : " + this.getClass());
				//
				// BeanUtils.copyProperties(cattleIntimationDetails,
				// cattelIntimationDetailsModel);
				// metaDataModel.setCattleIntimationGenId(cattleIntimationDetails.getCattleIntimationGenId());
				// metaDataModel.setCompanyGenId(cattleIntimationDetails.getCompanyGenId());
				// metaDataModel.setCreatedBy(cattleIntimationDetails.getCreatedBy());
				// metaDataModel.setReferenceNo(cattleIntimationDetails.getReferenceNo());
				// metaDataModel.setSource(cattleIntimationDetails.getSource());
				// metaDataModel.setFormVersion(cattleIntimationDetails.getFormVersion());
				// metaDataModel.setUpdatedBy(cattleIntimationDetails.getUpdatedBy());
				//
				// Status status =
				// statusRepo.findByStatusId(cattleIntimationDetails.getCurrentStatus());
				// if (status != null) {
				// cattelIntimationDetailsModel.setCurrentStatusDes(status.getDescription());
				// }
				//
				// cattelIntimationDetailsModel.setMetaData(metaDataModel);
				//
				// } else {
				// log.info("Response : No Data Found in db : cattel intimation details by
				// referenceNo: "
				// + referenceNo + " Method Name" + methodName + " Class : " + this.getClass());
				//
				// response.setHttpStatus(HttpStatus.NO_CONTENT);
				// response.setMessage(
				// " No Data Found in db : cattel intimation details by referenceNo:" +
				// referenceNo);
				//
				// }

			}

			if (inspectionForm != null) {
				// CattleComments
				List<InspectionCommentsModel> inspectionCommentsList = inspectionCommentsRepo
						.findByInspectionGenId(InspectionGenId);

				inspectionDetailModel.setInspectionCommentsModel(inspectionCommentsList);

				// surveyor sugn uuid
				Registered register = registeredRepo.findByUserNameAndCompanyRegGenId(
						inspectionForm.getSurveyorEmail(), inspectionForm.getCompanyGenId());
				if (register != null && register.getSignUUID() != null && !register.getSignUUID().trim().equals("")) {

					 inspectionDetailModel.setSurveyorSignUUID(register.getSignUUID());
				}

				response.setData(inspectionDetailModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching Inspection details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	
	//kishore start
	///inspection report
    @Override
    @Transactional(rollbackOn = Exception.class)
    public ResponseModel saveMarineInspectionSheet(InspectionFullSheetModel request) {
        String method = "saveMarineInspectionSheet";
        log.info("Request : Initializing runtime sheet save workflow in {} for Gen ID: {}", method, request != null ? request.getInspectionGenId() : "NULL");
        
        ResponseModel response = new ResponseModel();
        try {
            if (request == null || request.getInspectionGenId() == null || request.getCardType() == null) {
                log.warn("Respond : Validation check failed inside {} due to missing context details.", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Missing inspectionGenId or cardType.");
                return response;
            }

            Long inspectionGenId = request.getInspectionGenId();
            String actor = (request.getUpdatedBy() != null && !request.getUpdatedBy().isEmpty()) ? request.getUpdatedBy() : request.getCreatedBy();

            
            InspectionForm inspection =
            		inspectionRepo.findById(inspectionGenId)
                    .orElseThrow(() ->
                         new RuntimeException("Inspection not found"));

            if (inspection.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED) {
            	inspection.setCurrentStatus(CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
            	inspection.setUpdatedBy(actor);
            	inspection.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
                inspectionRepo.save(inspection);
                log.debug("Process : Core workflow lifecycle state advanced successfully to status configuration code: {}", CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
            }
                  
            log.info("Deleting existing inspection sheet for InspectionGenId : {}", inspectionGenId);
            marineControlCardRepo.deleteByInspectionGenId(inspectionGenId );
            log.debug("Process : Dropped duplicate old inspection cards database entries matching key: {}", inspectionGenId );

           
            if (request.getCards() != null) {
                for (InspectionCardModel cardModel : request.getCards()) {
                	InspectionMasterCard cardEntity = new InspectionMasterCard();
                    BeanUtils.copyProperties(cardModel, cardEntity, "fields");
                    cardEntity.setInspectionGenId(inspectionGenId);
                    cardEntity.setCardType(request.getCardType());
                    cardEntity.setCreatedBy(actor);
                    cardEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

					cardEntity.setFields(new ArrayList<>());
					if (cardModel.getFields() != null) {
						for (InspectionFieldModel fieldModel : cardModel.getFields()) {
							InspectionCardField fieldEntity = new InspectionCardField();
							BeanUtils.copyProperties(fieldModel, fieldEntity);
							fieldEntity.setControlCard(cardEntity);
							cardEntity.getFields().add(fieldEntity);
						}
					}
					marineControlCardRepo.save(cardEntity);
				}
			}

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Inspection values updated successfully.");
			response.setData(request);
			log.info("Respond : Finished saving inspection sheet matrix successfully within method {}.", method);

		} catch (Exception e) {
			log.error("Respond : Transaction execution dropped inside {}. Stack Error trace: {}", method, e.getMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
			response.setMessage("Failed saving data sheet: " + e.getLocalizedMessage());
		}
		return response;
	}

    @Override
    public ResponseModel getMarineInspectionSheet(Long inspectionGenId , String cardType) {
        String method = "getMarineInspectionSheet";
        log.info("Request : Query execution context initialized routing to {} for ID: {} and Type: {}", method, inspectionGenId , cardType);
        
        ResponseModel response = new ResponseModel();
        try {
            if (inspectionGenId  == null || cardType == null || cardType.trim().isEmpty()) {
                log.warn("Respond : Input constraints tracking parameter dropped verification inside {}.", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Missing parameter constraints.");
                return response;
            }

            List<InspectionMasterCard> savedCards =marineControlCardRepo.findByInspectionGenIdAndCardTypeIgnoreCase(inspectionGenId,cardType);
            log.info("Saved Cards Count = {}", savedCards.size());
            log.info("Inspection Id : {}", inspectionGenId);
            log.info("Card Type : {}", cardType);
            InspectionFullSheetModel outputSheet = new InspectionFullSheetModel();
            outputSheet.setInspectionGenId(inspectionGenId);
            outputSheet.setCardType(cardType);

            
            List<InspectionCardModel> cardModels = new ArrayList<>();

            
            if (savedCards.isEmpty()) {
                log.info("Process : No persistent data rows mapped. Extracting Master baseline configuration maps for type: {}", cardType);
                List<InspectionCardMaster> masterCards =cardMasterRepo.findByCardTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(cardType);
                log.info("Master Cards Count = {}", masterCards.size());
                if (masterCards.isEmpty()) {
                    response.setHttpStatus(HttpStatus.NO_CONTENT);
                    response.setMessage("No master template found for card type : " + cardType);
                    return response;}
                
                for (InspectionCardMaster card : masterCards) {
                	log.info("Card = {}, Fields = {}",
                            card.getCardName(),
                            card.getFields() == null ? "NULL" : card.getFields().size());
                	InspectionCardModel cm = new InspectionCardModel();
                    cm.setCardName(card.getCardName());
                    List<InspectionFieldModel> fieldModels = new ArrayList<>();
                    if (card.getFields() != null) {
                        for (InspectionFieldMaster field : card.getFields()) {
                            if(Boolean.TRUE.equals(field.getIsActive())){
                                InspectionFieldModel fm = new InspectionFieldModel();
                                fm.setFieldName(field.getFieldName());
                                fm.setFieldValue(field.getFieldValue());
                                fm.setStatusClass(field.getStatusClass());
                                fm.setIsActive(field.getIsActive());
                                fieldModels.add(fm);
                                }
                            }
                        }
                    cm.setFields(fieldModels);
                    cardModels.add(cm);
                }
            } else {
                log.info("Process : Rehydrating saved active inspection matrix layouts directly from user workspace profiles.");
                for (InspectionMasterCard card : savedCards) {
                    InspectionCardModel cm = new InspectionCardModel();
                    BeanUtils.copyProperties(card, cm, "fields");

					List<InspectionFieldModel> fieldModels = new ArrayList<>();
					if (card.getFields() != null) {
						for (InspectionCardField f : card.getFields()) {
							InspectionFieldModel fm = new InspectionFieldModel();
							BeanUtils.copyProperties(f, fm);
							fieldModels.add(fm);
						}
					}
					cm.setFields(fieldModels);
					cardModels.add(cm);
				}
			}

			outputSheet.setCards(cardModels);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data profile sheets populated cleanly.");
			response.setData(outputSheet);
			log.info("Response : Processing complete inside {}. Total elements packaged: {}", method, cardModels.size());

		} catch (Exception e) {
			log.error("Respond : Anomaly caught executing data sheet compilation inside {}: {}", method, e.getMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
			response.setMessage("Query request error: " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getInspectionMasterByCardType(String cardType) {
		String method = "getInspectionMasterByCardType";
		log.info("Request : Query master schema context initialized routing to {} for Type: {}", method, cardType);

		ResponseModel response = new ResponseModel();
		try {
			if (cardType == null || cardType.trim().isEmpty()) {
				log.warn(
						"Respond : Input constraints tracking parameter dropped verification inside {} due to null/blank cardType.",
						method);
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Missing parameter constraints: cardType is mandatory.");
				return response;
			}

			// Fetch only active master definition records matching the specified
			// vehicle/card type
			List<InspectionCardMaster> masterCards = cardMasterRepo
					.findByCardTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(cardType);

			if (masterCards.isEmpty()) {
				log.info("Process : No active master template schema mapped in database repository for type: {}", cardType);
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No active master configuration template found for card type: " + cardType);
				return response;
			}

			List<InspectionCardMasterModel> cardModels = new ArrayList<>();
			log.info("Process : Rehydrating master configuration template baseline layouts from blueprint profiles.");

			for (InspectionCardMaster cardEntity : masterCards) {
				InspectionCardMasterModel cm = new InspectionCardMasterModel();
				BeanUtils.copyProperties(cardEntity, cm, "fields");

				List<InspectionFieldMasterModel> fieldModels = new ArrayList<>();
				if (cardEntity.getFields() != null) {
					for (InspectionFieldMaster fieldEntity : cardEntity.getFields()) {
						// Business Requirement constraint check: return only active master sub-fields
						if (Boolean.TRUE.equals(fieldEntity.getIsActive())) {
							InspectionFieldMasterModel fm = new InspectionFieldMasterModel();
							BeanUtils.copyProperties(fieldEntity, fm);
							fieldModels.add(fm);
						}
					}
				}
				cm.setFields(fieldModels);
				cardModels.add(cm);
			}

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Master configuration layout sheets populated cleanly.");
			response.setData(cardModels);
			log.info("Response : Processing complete inside {}. Total master cards packaged: {}", method, cardModels.size());

		} catch (Exception e) {
			log.error("Respond : Anomaly caught executing master data sheet compilation inside {}: {}", method,
					e.getMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
			response.setMessage("Query master configuration request error: " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel saveInspectionMaster(InspectionCardMasterModel request) {
		String method = "saveInspectionMaster";
		log.info("Request : Initializing system master configuration save workflow in {} for Card Name: {}", method,
				request != null ? request.getCardName() : "NULL");

		ResponseModel response = new ResponseModel();
		try {
			if (request == null || request.getCardName() == null || request.getCardType() == null) {
				log.warn("Respond : Validation check failed inside {} due to missing structural metadata details.", method);
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Malformed request payload drop: missing cardName or cardType.");
				return response;
			}

			InspectionCardMaster cardEntity = new InspectionCardMaster();
			BeanUtils.copyProperties(request, cardEntity, "fields");
			cardEntity.setCardType(request.getCardType().toUpperCase());

			cardEntity.setFields(new ArrayList<>());
			if (request.getFields() != null) {
				for (InspectionFieldMasterModel fieldModel : request.getFields()) {
					InspectionFieldMaster fieldEntity = new InspectionFieldMaster();
					BeanUtils.copyProperties(fieldModel, fieldEntity);
					fieldEntity.setCardMaster(cardEntity); // Structural parent mapping relation assignment
					cardEntity.getFields().add(fieldEntity);
				}
			}

			cardMasterRepo.save(cardEntity);
			log.debug("Process : Core master definition framework parameters written safely onto schema registry.");

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Master component configurations updated successfully.");
			response.setData(request);
			log.info("Respond : Finished saving inspection system master sheet successfully within method {}.", method);

		} catch (Exception e) {
			log.error("Respond : Transaction execution dropped inside {}. Stack Error trace: {}", method, e.getMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
			response.setMessage("Failed saving master data sheet configuration: " + e.getLocalizedMessage());
		}
		return response;
	}
	// kishore end
    
    private String generateInspectionRefrenceNo(String companyGenId,String createdBy,String caseType) {
		String methodName = "generateRefrenceNo";
		String refrenceNo = "";
		try {
			log.info("Generateting RefrenceNo by userSurveyorLoginId: "
					+ createdBy + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			// financial year
			Calendar calendar = Calendar.getInstance();
			int currentYear = calendar.get(Calendar.YEAR);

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

			InspectionReferenceNoCounter referenceNoCounter = inspectionReferenceNoCounterRepo.findByCompanyGenId(companyGenId);
			
			if(referenceNoCounter==null) {
				
				Registered registered = registeredRepo.findByUserName(companyGenId);
				
				if(registered!=null) {
					referenceNoCounter=new InspectionReferenceNoCounter();
					
					referenceNoCounter.setCounter(0);
					referenceNoCounter.setRegCode(registered.getRegCode());
					referenceNoCounter.setRegAbbreviation(registered.getRegAbbreviation());
					referenceNoCounter.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
					referenceNoCounter.setCreatedBy(companyGenId);
					referenceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
					referenceNoCounter.setUpdatedBy(companyGenId);
					referenceNoCounter.setCompanyGenId(companyGenId);
				}else {
					throw new RuntimeException("No user found by id : "+companyGenId);
				}
				
			}
			
				String dateStr = currentYear + "-03-31 23:59:59";
				Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
				Timestamp updatedDtm = referenceNoCounter.getUpdatedDtm();
				Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());

				if (!updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
					referenceNoCounter.setCounter(1);
				} else {
					referenceNoCounter.setCounter(referenceNoCounter.getCounter() + 1);
				}
                 
				if(caseType!=null && caseType.trim().equals(CommonConstants.CASE_TYPE_VALUATION)) {
					// code/abbrevation/financial year/counter
					refrenceNo = referenceNoCounter.getRegCode() + "/" + referenceNoCounter.getRegAbbreviation() + "/"
							+ financialYear + "/VL-" + referenceNoCounter.getCounter();
				}else {
					// code/abbrevation/financial year/counter
					refrenceNo = referenceNoCounter.getRegCode() + "/" + referenceNoCounter.getRegAbbreviation() + "/"
							+ financialYear + "/PI-" + referenceNoCounter.getCounter();
				}
				

				referenceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				referenceNoCounter.setUpdatedBy(companyGenId);
				inspectionReferenceNoCounterRepo.save(referenceNoCounter);

				log.info("ReferenceNoCounter updated successfully " + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			
		} catch (Exception e) {
			log.error("An error occurred while generate RefrenceNo by companyGenId : "+companyGenId +" ,"+ e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			throw new RuntimeException(e);
		}
		return refrenceNo;
	}

	@Override
	public ResponseModel getInspectionDashboardData(String companyRegGenId, int page, int size) {
		String methodName = "getInspectionDashboardData";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Finding inspection dashboard data by  companyRegGenId : " + companyRegGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			//boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);

			Page<?> result = null;
			
			Pageable pageable = PageRequest.of(page, size);

			        result = inspectionRepo.findInspectionDashboard(
			                companyRegGenId,
			                pageable);
			    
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
				log.info("Respond : No Data found -- cattel dashboard data by  companyRegGenId : " + companyRegGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage(" No Data Found in db ");
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while finding inspection dashboard data ,error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
public ResponseModel saveInspectionEvaluation(InspectionValuationModel request) {
    ResponseModel response = new ResponseModel();
    try {
        Long inspectionId = request.getMetaData().getInspectionGenId();
        InspectionValuation entity = inspectionEvaluationRepo.findByInspectionGenId(inspectionId)
                .orElse(new InspectionValuation());

        boolean isUpdate = entity.getEvaluationGenId() != null;

        entity.setInspectionGenId(inspectionId);
        entity.setCompanyGenId(request.getMetaData().getCompanyGenId());
        entity.setReferenceNo(request.getMetaData().getReferenceNo());

        if (request.getReportHeader() != null)
            BeanUtils.copyProperties(request.getReportHeader(), entity);

        if (request.getBankDetails() != null)
            BeanUtils.copyProperties(request.getBankDetails(), entity);

        if (request.getVehicleDetails() != null)
            BeanUtils.copyProperties(request.getVehicleDetails(), entity);

        
        if (request.getGeneralDetails() != null)
            BeanUtils.copyProperties(request.getGeneralDetails(), entity);

        if (request.getInsuranceDetails() != null)
            BeanUtils.copyProperties(request.getInsuranceDetails(), entity);

        if (request.getAccidentInspection() != null)
            BeanUtils.copyProperties(request.getAccidentInspection(), entity);

        if (request.getNotes() != null)
            BeanUtils.copyProperties(request.getNotes(), entity);

        if (request.getValuationDetails() != null)
            BeanUtils.copyProperties(request.getValuationDetails(), entity);

        if (request.getClosingDetails() != null)
            BeanUtils.copyProperties(request.getClosingDetails(), entity);

        if (isUpdate) {
            entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
        }

        inspectionEvaluationRepo.save(entity);

        if (!isUpdate) {
            CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
                    .findById(inspectionId).orElse(null);

            if (cattleIntimationDetails != null
                    && cattleIntimationDetails.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED) {
                cattleIntimationDetails.setCurrentStatus(CommonConstants.STATUS_CATTLE_ABOUT_POLICY_UPLOADED);
                cattleIntimationDetailsRepo.save(cattleIntimationDetails);
            }
        }

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Inspection evaluation saved successfully");
        response.setData(request);
    } catch (Exception e) {
        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage("Error : " + e.getLocalizedMessage());
    }
    return response;
}

@Override
public ResponseModel getInspectionEvaluation(Long inspectionGenId) {
    String methodName = "getInspectionEvaluation";
    ResponseModel response = new ResponseModel();
    try {
        log.info("Request : Fetching Inspection Evaluation details for ID: " + inspectionGenId);

        InspectionValuation entity = inspectionEvaluationRepo.findByInspectionGenId(inspectionGenId).orElse(null);

        if (entity == null) {
            response.setHttpStatus(HttpStatus.NO_CONTENT);
            response.setMessage("No inspection evaluation record found");
            return response;
        }

        InspectionValuationModel model = new InspectionValuationModel();

        InspectionValuationModel.ReportHeader header = new InspectionValuationModel.ReportHeader();
        BeanUtils.copyProperties(entity, header);
        model.setReportHeader(header);

        InspectionValuationModel.BankDetails bank = new InspectionValuationModel.BankDetails();
        BeanUtils.copyProperties(entity, bank);
        model.setBankDetails(bank);

        InspectionValuationModel.VehicleDetails vehicle = new InspectionValuationModel.VehicleDetails();
        BeanUtils.copyProperties(entity, vehicle);
        model.setVehicleDetails(vehicle);

        InspectionValuationModel.GeneralDetails general = new InspectionValuationModel.GeneralDetails();
        BeanUtils.copyProperties(entity, general);
        model.setGeneralDetails(general);

        InspectionValuationModel.InsuranceDetails insurance = new InspectionValuationModel.InsuranceDetails();
        BeanUtils.copyProperties(entity, insurance);
        model.setInsuranceDetails(insurance);

        InspectionValuationModel.AccidentInspection accident = new InspectionValuationModel.AccidentInspection();
        BeanUtils.copyProperties(entity, accident);
        model.setAccidentInspection(accident);

        InspectionValuationModel.Notes notes = new InspectionValuationModel.Notes();
        BeanUtils.copyProperties(entity, notes);
        model.setNotes(notes);

        InspectionValuationModel.ValuationDetails valuation = new InspectionValuationModel.ValuationDetails();
        BeanUtils.copyProperties(entity, valuation);
        model.setValuationDetails(valuation);

        InspectionValuationModel.ClosingDetails closing = new InspectionValuationModel.ClosingDetails();
        BeanUtils.copyProperties(entity, closing);
        model.setClosingDetails(closing);

        InspectionValuationModel.MetaData meta = new InspectionValuationModel.MetaData();
        meta.setInspectionGenId(entity.getInspectionGenId());
        meta.setCompanyGenId(entity.getCompanyGenId());
        meta.setReferenceNo(entity.getReferenceNo());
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

}
